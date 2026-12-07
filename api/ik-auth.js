// Gives a staff browser a short-lived signed token so it can upload straight to ImageKit.
// The ImageKit PRIVATE key stays here on the server (Vercel Environment Variable IK_PRIVATE_KEY).
const crypto = require("crypto");
const requireStaff = require("./_staff");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") { res.status(405).json({ error: "Method not allowed" }); return; }
  const user = await requireStaff(req, res); if (!user) return;
  const priv = (process.env.IK_PRIVATE_KEY || "").trim(), pub = (process.env.IK_PUBLIC_KEY || "").trim();
  if (!priv || !pub) { res.status(500).json({ error: "ImageKit keys are not added in Vercel yet." }); return; }
  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 25 * 60;
  const signature = crypto.createHmac("sha1", priv).update(token + expire).digest("hex");
  res.status(200).json({ token, expire, signature, publicKey: pub });
};
