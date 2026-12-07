// Shared check for the upload API: only a logged-in STAFF account may use it.
// Uses the Vercel Environment Variables SB_URL and SB_KEY (already set for the website).
module.exports = async function requireStaff(req, res) {
  const url = (process.env.SB_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SB_KEY || "").trim();
  if (!url || !key) { res.status(500).json({ error: "Supabase is not configured on the server." }); return null; }
  const jwt = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!jwt) { res.status(401).json({ error: "Please log in as staff." }); return null; }
  try {
    const u = await fetch(url + "/auth/v1/user", { headers: { apikey: key, Authorization: "Bearer " + jwt } });
    if (!u.ok) { res.status(401).json({ error: "Session expired. Please log in again." }); return null; }
    const user = await u.json();
    const p = await fetch(url + "/rest/v1/profiles?select=role&id=eq." + encodeURIComponent(user.id), { headers: { apikey: key, Authorization: "Bearer " + jwt } });
    const rows = p.ok ? await p.json() : [];
    if (!rows[0] || rows[0].role !== "staff") { res.status(403).json({ error: "Staff accounts only." }); return null; }
    return user;
  } catch (e) { res.status(500).json({ error: "Could not verify the account." }); return null; }
};
