// Step 2 of payment: after Razorpay Checkout succeeds, the browser sends the three values it got.
// We check the signature, then ask Razorpay itself whether the money was really captured,
// and only then write the purchase row (this unlocks the PDF for that student).
const Z = require("./_rzp");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }
  const e = Z.env();
  if (!Z.ready(e)) { res.status(500).json({ error: "Payment is not set up on the server yet." }); return; }
  const jwt = Z.bearer(req);
  if (!jwt) { res.status(401).json({ error: "Please log in to continue." }); return; }
  const b = Z.readBody(req);
  const oid = String(b.razorpay_order_id || ""), pid = String(b.razorpay_payment_id || ""), sig = String(b.razorpay_signature || "");
  if (!/^order_\w+$/.test(oid) || !/^pay_\w+$/.test(pid) || !sig) { res.status(400).json({ error: "Bad payment details." }); return; }
  const expect = Z.crypto.createHmac("sha256", e.keySecret).update(oid + "|" + pid).digest("hex");
  if (!Z.safeEqual(expect, sig)) { res.status(400).json({ error: "Payment signature did not match." }); return; }
  try {
    // login check, order and payment lookups all at once (was three calls one after the other)
    const [user, o, p] = await Promise.all([Z.getUser(e, jwt), Z.rzp(e, "GET", "/v1/orders/" + oid), Z.rzp(e, "GET", "/v1/payments/" + pid)]);
    if (!user) { res.status(401).json({ error: "Session expired. Please log in again." }); return; }
    const a = { user, jwt };
    if (!o.ok || !p.ok) { res.status(502).json({ error: "Could not confirm the payment with Razorpay." }); return; }
    const n = o.j.notes || {};
    if (n.user_id !== a.user.id) { res.status(403).json({ error: "This payment belongs to another account." }); return; }
    if (p.j.order_id !== oid || p.j.status !== "captured" || p.j.amount !== o.j.amount) { res.status(402).json({ error: "Payment is not completed yet." }); return; }
    const m = await Z.getMaterial(e, a.jwt, n.material_id);
    if (!m || o.j.amount !== (Number(m.price_inr) || 50) * 100) { res.status(400).json({ error: "Amount does not match the file price." }); return; }
    if (!(await Z.grantPurchase(e, a.user.id, n.material_id, pid))) { res.status(500).json({ error: "Payment received but unlock failed. Contact support with payment id " + pid + "." }); return; }
    res.status(200).json({ ok: true });
  } catch (x) { res.status(500).json({ error: "Something went wrong. Contact support with payment id " + pid + "." }); }
};
