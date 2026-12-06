// Reads latest notices from official exam-board websites and rewrites the
// marked blocks in the HTML pages. If a site cannot be read, its block is left unchanged.
const fs = require("fs");
const MOCK = process.env.MOCK_BASE;
const TARGETS = [
  { id: "CET", file: "cet.html", bases: ["https://cetcell.mahacet.org/"], wp: true,
    keep: /cet|pcb|pcm|biolog|syllabus|marking|brochure|schedule|attempt|2027|notice|circular|cap|admission/i },
  { id: "MH", file: "updates.html", bases: ["https://mahahsscboard.in/"], wp: false,
    keep: /time ?table|date ?sheet|result|exam|schedule|supplement|circular|hall|admit|syllabus|notice|ssc|hsc|2027/i },
  { id: "CBSE", file: "updates.html", bases: ["https://www.cbse.gov.in/", "https://cbseacademic.nic.in/"], wp: false,
    keep: /time ?table|date ?sheet|result|exam|schedule|supplement|circular|admit|syllabus|notice|class|2027|sample/i }
];
const SKIP = /mba|mca|m\.?arch|llb|b\.?ed|bhmct|hotel|law|bca|bba|recruit|tender|vacanc/i;
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const strip = s => s.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&#8211;|&ndash;/g,"-").replace(/&#8217;/g,"'").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();

async function get(u) {
  const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (compatible; GSA-site-updater)" }, redirect: "follow" });
  if (!r.ok) throw new Error(u + " -> " + r.status);
  return r.text();
}
function pdfLinks(html, base, hosts) {
  const out = [], re = /<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    let url; try { url = new URL(m[1], base); } catch { continue; }
    if (!/\.pdf$/i.test(url.pathname) || !hosts.some(h => url.hostname.endsWith(h))) continue;
    const file = decodeURIComponent(url.pathname.split("/").pop()).replace(/\.pdf$/i,"").replace(/[_-]+/g," ").trim();
    let title = strip(m[2]);
    if (!title || /^(download|click here|view|pdf|read more|new)$/i.test(title)) title = file;
    const ym = url.pathname.match(/(\d{4})\/(\d{2})\//);
    out.push({ title, url: url.href, key: ym ? ym[1] + ym[2] : "000000", file });
  }
  return out;
}
async function wpPosts(base) {
  const j = JSON.parse(await get(base + "wp-json/wp/v2/posts?per_page=20&_fields=title,link,date"));
  return j.map(p => ({ title: strip(p.title.rendered), url: p.link, key: p.date.slice(0,4) + p.date.slice(5,7), file: "" }));
}

async function run(t) {
  const bases = MOCK ? [MOCK] : t.bases;
  const hosts = MOCK ? ["localhost"] : bases.map(b => new URL(b).hostname.replace(/^www\./, ""));
  let items = [];
  for (const b of bases) {
    try { items = items.concat(pdfLinks(await get(b), b, hosts)); } catch (e) { console.log(t.id, "page:", e.message); }
    if (t.wp) try { items = items.concat(await wpPosts(b)); } catch (e) { console.log(t.id, "wp-api:", e.message); }
  }
  const seen = new Set();
  items = items.filter(i => !seen.has(i.url) && seen.add(i.url) && t.keep.test(i.title + " " + i.file) && !SKIP.test(i.title + " " + i.file));
  items.sort((a, b) => b.key.localeCompare(a.key));
  items = items.slice(0, 10);
  if (!items.length) { console.log(t.id, ": no notices found, unchanged."); return false; }

  const list = '<ul class="chs">' + items.map(i => {
    const d = i.key !== "000000" ? ` <small>${MON[+i.key.slice(4) - 1]} ${i.key.slice(0,4)}</small>` : "";
    return `<li><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a>${d}</li>`;
  }).join("") + "</ul>";

  const S = `<!--${t.id}-NOTICES-START-->`, E = `<!--${t.id}-NOTICES-END-->`;
  const h = fs.readFileSync(t.file, "utf8");
  const a = h.indexOf(S), b = h.indexOf(E);
  if (a < 0 || b < 0) { console.log(t.id, ": markers missing in", t.file); return false; }
  if (h.slice(a + S.length, b).includes(list)) { console.log(t.id, ": no change."); return true; }
  const d = new Date(), stamp = `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const block = `\n${list}\n<p style="color:var(--muted);font-size:14px;margin:12px 0 0">Auto-updated from the official website on ${stamp}.</p>\n`;
  fs.writeFileSync(t.file, h.slice(0, a + S.length) + block + h.slice(b));
  console.log(t.id, ": updated,", items.length, "notices.");
  return true;
}
function stampFile(file) {
  const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
  let hr = ist.getUTCHours(); const ap = hr >= 12 ? "PM" : "AM"; hr = hr % 12 || 12;
  const txt = `Official notices last checked: ${ist.getUTCDate()} ${MON[ist.getUTCMonth()]} ${ist.getUTCFullYear()}, ${hr}:${String(ist.getUTCMinutes()).padStart(2,"0")} ${ap} IST`;
  const S = "<!--LASTCHECK-START-->", E = "<!--LASTCHECK-END-->";
  const h = fs.readFileSync(file, "utf8"), a = h.indexOf(S), b = h.indexOf(E);
  if (a < 0 || b < 0) return;
  fs.writeFileSync(file, h.slice(0, a + S.length) + txt + h.slice(b));
  console.log(file, ":", txt);
}
(async () => {
  const ok = {};
  for (const t of TARGETS) { try { if (await run(t)) ok[t.file] = true; } catch (e) { console.log(t.id, "error:", e.message); } }
  Object.keys(ok).forEach(stampFile);
})();
