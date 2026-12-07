// Gives a logged-in student a short-lived download link for a PDF.
// Free PDF: any logged-in account. Paid PDF: only if bought (row in public.purchases) or staff.
// PDFs are stored as PRIVATE files in ImageKit, so their plain link never works without this step.
const crypto = require("crypto");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") { res.status(405).json({ error: "Method not allowed" }); return; }
  const base = (process.env.SB_URL || "").trim().replace(/\/+$/, ""), key = (process.env.SB_KEY || "").trim();
  const priv = (process.env.IK_PRIVATE_KEY || "").trim();
  if (!base || !key || !priv) { res.status(500).json({ error: "Download is not set up on the server yet." }); return; }
  const jwt = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const id = String((req.query && req.query.id) || "");
  if (!jwt) { res.status(401).json({ error: "Please log in to download." }); return; }
  if (!/^[0-9a-f-]{36}$/i.test(id)) { res.status(400).json({ error: "Bad file id." }); return; }
  const H = { apikey: key, Authorization: "Bearer " + jwt };
  try {
    const u = await fetch(base + "/auth/v1/user", { headers: H });
    if (!u.ok) { res.status(401).json({ error: "Session expired. Please log in again." }); return; }
    const user = await u.json();
    const mr = await fetch(base + "/rest/v1/materials?select=id,url,file_type,is_free,price_inr&id=eq." + id, { headers: H });
    const rows = mr.ok ? await mr.json() : [];
    const f = rows[0];
    if (!f) { res.status(404).json({ error: "File not found." }); return; }
    if (f.file_type !== "pdf") { res.status(200).json({ url: f.url }); return; }
    let allowed = !!f.is_free;
    if (!allowed) {
      const pr = await fetch(base + "/rest/v1/profiles?select=role&id=eq." + encodeURIComponent(user.id), { headers: H });
      const p = pr.ok ? await pr.json() : [];
      if (p[0] && p[0].role === "staff") allowed = true;
    }
    if (!allowed) {
      const br = await fetch(base + "/rest/v1/purchases?select=material_id&material_id=eq." + id + "&user_id=eq." + encodeURIComponent(user.id), { headers: H });
      const b = br.ok ? await br.json() : [];
      if (b.length) allowed = true;
    }
    if (!allowed) { res.status(402).json({ locked: true, price: f.price_inr || 50 }); return; }
    const m = /^(https:\/\/ik\.imagekit\.io\/[^/]+)\/(.+)$/.exec(f.url);
    if (!m) { res.status(500).json({ error: "Bad file address." }); return; }
    const exp = Math.floor(Date.now() / 1000) + 15 * 60;
    const withAttach = f.url + (f.url.includes("?") ? "&" : "?") + "ik-attachment=true";
    const sig = crypto.createHmac("sha1", priv).update(withAttach.replace(m[1] + "/", "") + exp).digest("hex");
    res.status(200).json({ url: withAttach + "&ik-t=" + exp + "&ik-s=" + sig });
  } catch (e) { res.status(500).json({ error: "Something went wrong. Please try again." }); }
};
