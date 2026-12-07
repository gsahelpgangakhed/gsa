// Writes the Supabase URL and anon key into every page. Used by the "Set Supabase keys" GitHub Action.
const fs = require("fs");
const url = (process.env.SB_URL || "").trim().replace(/\/+$/, "");
const key = (process.env.SB_KEY || "").trim();
function fail(m) { console.error("ERROR: " + m); process.exit(1); }
if (!/^https:\/\/[a-z0-9]{8,40}\.supabase\.co$/.test(url)) fail("Project URL must look like https://abcdxyz.supabase.co");
if (/^sb_secret_/.test(key)) fail("This is a SECRET key. Use the anon / publishable key.");
if (key.startsWith("eyJ")) {
  let role = "";
  try { role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role; } catch (e) { fail("Key is not a valid JWT."); }
  if (role !== "anon") fail("This key has role '" + role + "'. Only the anon public key is allowed on a website.");
} else if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) fail("Key must be the anon public key.");
let n = 0;
for (const f of fs.readdirSync(".").filter(f => f.endsWith(".html"))) {
  const h = fs.readFileSync(f, "utf8");
  const out = h.replace(/var SB=\{url:"[^"]*",key:"[^"]*"\};/, () => 'var SB={url:"' + url + '",key:"' + key + '"};');
  if (out !== h) { fs.writeFileSync(f, out); n++; }
}
console.log("Updated " + n + " pages.");
