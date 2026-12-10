// Vercel build: copies the website into dist/ and puts the Supabase keys (from Vercel
// Environment Variables SB_URL and SB_KEY) into every page. Development files stay out of dist/.
const fs = require("fs"), path = require("path");
const url = (process.env.SB_URL || "").trim().replace(/\/+$/, "");
const key = (process.env.SB_KEY || "").trim();
const out = "dist";
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
let ok = false;
if (url || key) {
  if (!/^https:\/\/[a-z0-9]{8,40}\.supabase\.co$/.test(url)) { console.error("ERROR: SB_URL must look like https://abcdxyz.supabase.co"); process.exit(1); }
  if (/^sb_secret_/.test(key)) { console.error("ERROR: SB_KEY is a SECRET key. Use the anon / publishable key."); process.exit(1); }
  if (key.startsWith("eyJ")) {
    let role = "";
    try { role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role; } catch (e) { console.error("ERROR: SB_KEY is not a valid key."); process.exit(1); }
    if (role !== "anon") { console.error("ERROR: SB_KEY has role '" + role + "'. Only the anon public key is allowed."); process.exit(1); }
  } else if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) { console.error("ERROR: SB_KEY must be the anon public key."); process.exit(1); }
  ok = true;
} else {
  console.warn("NOTE: SB_URL and SB_KEY are not set in Vercel. Login stays switched off until you add them.");
}
let pages = 0;
for (const f of fs.readdirSync(".")) {
  if (f.endsWith(".html")) {
    let h = fs.readFileSync(f, "utf8");
    if (ok) h = h.replace(/var SB=\{url:"[^"]*",key:"[^"]*"\};/, () => 'var SB={url:"' + url + '",key:"' + key + '"};');
    fs.writeFileSync(path.join(out, f), h); pages++;
  } else if (["questions.json", "mcq-cet.json", "rh-pay.js", "robots.txt", "sitemap.xml"].includes(f)) {
    fs.copyFileSync(f, path.join(out, f));
  }
}
fs.cpSync("assets", path.join(out, "assets"), { recursive: true });
console.log("Built " + pages + " pages into dist/" + (ok ? " with Supabase keys." : " without Supabase keys."));
