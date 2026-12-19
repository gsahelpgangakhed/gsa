/* Shared helpers for the Test Series and usage APIs (new file, does not touch the existing api files). */
const SB_URL = (process.env.SB_URL || "").replace(/\/+$/, "");
const ANON = process.env.SB_KEY || "";
const SERVICE = process.env.SB_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || "";
const RZP_ID = process.env.RAZORPAY_KEY_ID || process.env.RZP_KEY_ID || "";
const RZP_SECRET = process.env.RAZORPAY_KEY_SECRET || process.env.RZP_KEY_SECRET || "";
const PRICE_INR = Number(process.env.TESTSERIES_PRICE_INR) || 100;
const SUB_DAYS = Number(process.env.TESTSERIES_DAYS) || 30;
const DAILY_LIMIT = 2;

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}
function body(req) {
  var b = req.body;
  if (b && typeof b === "object") return b;
  if (typeof b === "string") { try { return JSON.parse(b); } catch (e) { return {}; } }
  return {};
}
function istDay(d) { return new Date((d ? d.getTime() : Date.now()) + 19800000).toISOString().slice(0, 10); }
function configOk(res) {
  if (!SB_URL || !ANON || !SERVICE) {
    send(res, 500, { error: "Server is not set up. Add SB_URL, SB_KEY and the Supabase service role key (SB_SERVICE_KEY) in Vercel." });
    return false;
  }
  return true;
}
/* Returns {id,email} for a valid logged-in user, otherwise null. */
async function getUser(req) {
  var h = req.headers.authorization || "";
  var t = h.replace(/^Bearer\s+/i, "");
  if (!t) return null;
  try {
    var r = await fetch(SB_URL + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + t } });
    if (!r.ok) return null;
    var u = await r.json();
    return u && u.id ? { id: u.id, email: u.email || "" } : null;
  } catch (e) { return null; }
}
/* Service-role call to Supabase REST. Never sent to the browser. */
async function svc(path, opt) {
  opt = opt || {};
  var headers = Object.assign({ apikey: SERVICE, Authorization: "Bearer " + SERVICE, "Content-Type": "application/json" }, opt.headers || {});
  var r = await fetch(SB_URL + "/rest/v1/" + path, { method: opt.method || "GET", headers: headers, body: opt.body ? JSON.stringify(opt.body) : undefined });
  var txt = await r.text(), data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
  return { ok: r.ok, status: r.status, data: data };
}
async function isStaff(userId) {
  var r = await svc("profiles?id=eq." + encodeURIComponent(userId) + "&select=role&limit=1");
  return !!(r.ok && r.data && r.data[0] && r.data[0].role === "staff");
}
async function activeSub(userId) {
  var now = new Date().toISOString();
  var r = await svc("subscriptions?user_id=eq." + encodeURIComponent(userId) + "&ends_at=gt." + encodeURIComponent(now) + "&order=ends_at.desc&limit=1");
  return r.ok && r.data && r.data[0] ? r.data[0] : null;
}
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

module.exports = { SB_URL, ANON, RZP_ID, RZP_SECRET, PRICE_INR, SUB_DAYS, DAILY_LIMIT, send, body, istDay, configOk, getUser, svc, isStaff, activeSub, shuffle };
