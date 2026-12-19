/* Checks the Razorpay payment on the server and then adds the subscription row. */
const crypto = require("crypto");
const T = require("./_ts.js");
module.exports = async function (req, res) {
  if (req.method !== "POST") return T.send(res, 405, { error: "Use POST." });
  if (!T.configOk(res)) return;
  const user = await T.getUser(req);
  if (!user) return T.send(res, 401, { error: "Please log in first." });
  const b = T.body(req), oid = String(b.razorpay_order_id || ""), pid = String(b.razorpay_payment_id || ""), sig = String(b.razorpay_signature || "");
  if (!oid || !pid || !sig) return T.send(res, 400, { error: "Payment details missing." });
  const want = crypto.createHmac("sha256", T.RZP_SECRET).update(oid + "|" + pid).digest("hex");
  const a = Buffer.from(want), c = Buffer.from(sig);
  if (a.length !== c.length || !crypto.timingSafeEqual(a, c)) return T.send(res, 400, { error: "Payment could not be verified." });
  const auth = { Authorization: "Basic " + Buffer.from(T.RZP_ID + ":" + T.RZP_SECRET).toString("base64") };
  try {
    const [orR, pyR] = await Promise.all([
      fetch("https://api.razorpay.com/v1/orders/" + encodeURIComponent(oid), { headers: auth }),
      fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(pid), { headers: auth })
    ]);
    const order = await orR.json(), pay = await pyR.json();
    if (!orR.ok || !pyR.ok) return T.send(res, 502, { error: "Could not confirm the payment with Razorpay." });
    if (!order.notes || order.notes.user_id !== user.id || order.notes.plan !== "testseries") return T.send(res, 403, { error: "This payment belongs to another account." });
    if (pay.order_id !== oid || pay.status !== "captured" || pay.amount !== T.PRICE_INR * 100) return T.send(res, 402, { error: "Payment is not complete yet. If money was deducted, it will be added after confirmation." });
    const cur = await T.activeSub(user.id);
    const start = cur ? new Date(cur.ends_at) : new Date();
    const end = new Date(start.getTime() + T.SUB_DAYS * 86400000);
    const ins = await T.svc("subscriptions?on_conflict=payment_ref", {
      method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      body: { user_id: user.id, plan: "testseries", starts_at: start.toISOString(), ends_at: end.toISOString(), payment_ref: pid }
    });
    if (!ins.ok) return T.send(res, 500, { error: "Payment received but the subscription could not be saved. Contact the academy with payment id " + pid + "." });
    const row = Array.isArray(ins.data) && ins.data[0] ? ins.data[0] : null;
    return T.send(res, 200, { ok: true, ends_at: row ? row.ends_at : (cur ? cur.ends_at : end.toISOString()) });
  } catch (e) { return T.send(res, 502, { error: "Could not confirm the payment." }); }
};
