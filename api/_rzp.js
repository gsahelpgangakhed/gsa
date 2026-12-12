// Shared helpers for Razorpay payments (used by create-order, verify-payment, razorpay-webhook).
// Vercel Environment Variables used here:
//   SB_URL, SB_KEY                 (already set for the website)
//   RAZORPAY_KEY_ID                (rzp_test_... in test mode, rzp_live_... in live mode)
//   RAZORPAY_KEY_SECRET            (server only, never in the website files)
//   SUPABASE_SERVICE_ROLE_KEY      (server only, used ONLY to write the purchases table)
const crypto = require("crypto");

function env() {
  const t = (k) => (process.env[k] || "").trim();
  return {
    sbUrl: t("SB_URL").replace(/\/+$/, ""),
    sbKey: t("SB_KEY"),
    svcKey: t("SUPABASE_SERVICE_ROLE_KEY"),
    keyId: t("RAZORPAY_KEY_ID"),
    keySecret: t("RAZORPAY_KEY_SECRET"),
    whSecret: t("RAZORPAY_WEBHOOK_SECRET")
  };
}

function ready(e) { return !!(e.sbUrl && e.sbKey && e.svcKey && e.keyId && e.keySecret); }

function readBody(req) {
  const b = req.body;
  if (b && typeof b === "object" && !Buffer.isBuffer(b)) return b;
  try { return JSON.parse(typeof b === "string" ? b : Buffer.isBuffer(b) ? b.toString() : "{}"); } catch (x) { return {}; }
}

// Checks the Supabase login token. Returns { user, jwt } or null (after sending the error reply).
async function requireUser(req, res, e) {
  const jwt = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!jwt) { res.status(401).json({ error: "Please log in to continue." }); return null; }
  try {
    const u = await fetch(e.sbUrl + "/auth/v1/user", { headers: { apikey: e.sbKey, Authorization: "Bearer " + jwt } });
    if (!u.ok) { res.status(401).json({ error: "Session expired. Please log in again." }); return null; }
    return { user: await u.json(), jwt };
  } catch (x) { res.status(500).json({ error: "Could not verify the login." }); return null; }
}

// Same check as requireUser, but returns the user (or null) without sending a reply, so it can run in parallel with other calls.
async function getUser(e, jwt) {
  if (!jwt) return null;
  try {
    const u = await fetch(e.sbUrl + "/auth/v1/user", { headers: { apikey: e.sbKey, Authorization: "Bearer " + jwt } });
    return u.ok ? await u.json() : null;
  } catch (x) { return null; }
}
function bearer(req) { return String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""); }

// One PDF row from the materials table (read with the student's own token, same as get-file.js).
async function getMaterial(e, jwt, id) {
  const r = await fetch(e.sbUrl + "/rest/v1/materials?select=id,title,file_type,is_free,price_inr&id=eq." + encodeURIComponent(id), { headers: { apikey: e.sbKey, Authorization: "Bearer " + jwt } });
  const rows = r.ok ? await r.json() : [];
  return rows[0] || null;
}

async function alreadyBought(e, userId, materialId) {
  const r = await fetch(e.sbUrl + "/rest/v1/purchases?select=material_id&user_id=eq." + encodeURIComponent(userId) + "&material_id=eq." + encodeURIComponent(materialId),
    { headers: { apikey: e.svcKey, Authorization: "Bearer " + e.svcKey } });
  const rows = r.ok ? await r.json() : [];
  return rows.length > 0;
}

async function rzp(e, method, path, body) {
  const r = await fetch("https://api.razorpay.com" + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(e.keyId + ":" + e.keySecret).toString("base64") },
    body: body ? JSON.stringify(body) : undefined
  });
  let j = {}; try { j = await r.json(); } catch (x) {}
  return { ok: r.ok, status: r.status, j };
}

// Writes the purchase row (this unlocks the PDF). Safe to call twice (duplicates are ignored).
async function grantPurchase(e, userId, materialId, paymentId) {
  const r = await fetch(e.sbUrl + "/rest/v1/purchases?on_conflict=user_id,material_id", {
    method: "POST",
    headers: { apikey: e.svcKey, Authorization: "Bearer " + e.svcKey, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: userId, material_id: materialId, payment_ref: paymentId })
  });
  return r.ok;
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = { crypto, env, ready, readBody, requireUser, getUser, bearer, getMaterial, alreadyBought, rzp, grantPurchase, safeEqual };
