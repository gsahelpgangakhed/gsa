// Deletes one file from ImageKit (staff only). The list entry is removed by staff.html in Supabase.
const requireStaff = require("./_staff");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }
  const user = await requireStaff(req, res); if (!user) return;
  const priv = (process.env.IK_PRIVATE_KEY || "").trim();
  if (!priv) { res.status(500).json({ error: "ImageKit keys are not added in Vercel yet." }); return; }
  let body = req.body; if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const id = body && body.fileId;
  if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) { res.status(400).json({ error: "Bad file id." }); return; }
  const r = await fetch("https://api.imagekit.io/v1/files/" + id, { method: "DELETE", headers: { Authorization: "Basic " + Buffer.from(priv + ":").toString("base64") } });
  if (r.ok || r.status === 404) { res.status(200).json({ ok: true }); return; }
  res.status(502).json({ error: "ImageKit could not delete the file." });
};
