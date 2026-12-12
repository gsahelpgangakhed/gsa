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
// ---- Speed-ups applied to every page at build time (the source pages stay untouched) ----
const ESM = 'import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm").then(function(m){return m.createClient(SB.url,SB.key)})';
// Supabase library: own domain first (fast, cached), jsDelivr as backup. Replaces the slow "+esm" import.
const LOAD_SB = '(window.__rhSB||(window.__rhSB=new Promise(function(ok,no){var d=document,s=d.createElement("script");s.src="/vendor/supabase.js";s.onload=ok;s.onerror=function(){var t=d.createElement("script");t.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";t.onload=ok;t.onerror=no;d.head.appendChild(t)};d.head.appendChild(s)}))).then(function(){return window.supabase.createClient(SB.url,SB.key)})';
const FONT = '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Mukta:wght@400;600;700&display=swap" rel="stylesheet">';
const FONT_FAST = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Mukta:wght@400;600;700&display=swap" media="print" onload="this.media=\'all\'"><noscript>' + FONT + '</noscript>';
// Blur effects are very heavy on phones: switch them off on small screens.
const LIGHT_CSS = '<style>@media(max-width:820px){dialog::backdrop{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}header.nav{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#fff!important}}</style>';
function speedUp(h) {
  h = h.split(ESM).join(LOAD_SB);
  h = h.split(FONT).join(FONT_FAST);
  let pre = "";
  if (ok) pre += '<link rel="preconnect" href="' + url + '" crossorigin>';
  if (h.includes('src="rh-pay.js"')) pre += '<link rel="preconnect" href="https://checkout.razorpay.com" crossorigin><link rel="dns-prefetch" href="https://api.razorpay.com">';
  return h.replace("</head>", pre + LIGHT_CSS + "</head>");
}
let pages = 0;
for (const f of fs.readdirSync(".")) {
  if (f.endsWith(".html")) {
    let h = fs.readFileSync(f, "utf8");
    if (ok) h = h.replace(/var SB=\{url:"[^"]*",key:"[^"]*"\};/, () => 'var SB={url:"' + url + '",key:"' + key + '"};');
    h = speedUp(h);
    fs.writeFileSync(path.join(out, f), h); pages++;
  } else if (["questions.json", "mcq-cet.json", "rh-pay.js", "rh-ui.css", "rh-ui.js", "robots.txt", "sitemap.xml"].includes(f)) {
    fs.copyFileSync(f, path.join(out, f));
  }
}
fs.cpSync("assets", path.join(out, "assets"), { recursive: true });
console.log("Built " + pages + " pages into dist/" + (ok ? " with Supabase keys." : " without Supabase keys."));

// Download the Supabase library once at build time so visitors get it from our own domain.
// If this fails the pages quietly fall back to jsDelivr, so the build never breaks because of it.
(async () => {
  try {
    const r = await fetch("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js");
    const t = r.ok ? await r.text() : "";
    if (t.length > 50000 && t.includes("createClient")) {
      fs.mkdirSync(path.join(out, "vendor"), { recursive: true });
      fs.writeFileSync(path.join(out, "vendor", "supabase.js"), t);
      console.log("Supabase library saved to dist/vendor/supabase.js (" + Math.round(t.length / 1024) + " KB).");
    } else console.warn("NOTE: could not download the Supabase library; pages will use the jsDelivr backup.");
  } catch (e) { console.warn("NOTE: Supabase library download failed; pages will use the jsDelivr backup."); }
})();
