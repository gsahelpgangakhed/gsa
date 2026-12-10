// Backup path: Razorpay calls this URL itself when a payment is captured, so a student is
// unlocked even if they closed the browser right after paying.
// Razorpay Dashboard > Account & Settings > Webhooks > URL: https://YOUR-DOMAIN/api/razorpay-webhook
// Event to tick: payment.captured     Secret: same value as RAZORPAY_WEBHOOK_SECRET in Vercel.
const Z = require("./_rzp");
function raw(req) {
  return new Promise((ok, no) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => ok(Buffer.concat(c))); req.on("error", no); });
}
module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).end(); return; }
  const e = Z.env();
  if (!Z.ready(e) || !e.whSecret) { res.status(500).json({ error: "Webhook is not set up." }); return; }
  const body = await raw(req);
  const expect = Z.crypto.createHmac("sha256", e.whSecret).update(body).digest("hex");
  if (!Z.safeEqual(expect, String(req.headers["x-razorpay-signature"] || ""))) { res.status(400).json({ error: "Bad signature." }); return; }
  let ev; try { ev = JSON.parse(body.toString("utf8")); } catch (x) { res.status(400).end(); return; }
  if (ev.event !== "payment.captured" && ev.event !== "order.paid") { res.status(200).json({ ignored: true }); return; }
  try {
    const p = ev.payload && ev.payload.payment && ev.payload.payment.entity;
    if (!p || !p.order_id || p.status !== "captured") { res.status(200).json({ ignored: true }); return; }
    const o = await Z.rzp(e, "GET", "/v1/orders/" + p.order_id);
    const n = (o.ok && o.j.notes) || {};
    if (!n.user_id || !n.material_id || o.j.amount !== p.amount) { res.status(200).json({ ignored: true }); return; }
    const ok = await Z.grantPurchase(e, n.user_id, n.material_id, p.id);
    res.status(ok ? 200 : 500).json({ ok });
  } catch (x) { res.status(500).json({ error: "retry" }); }
};
module.exports.config = { api: { bodyParser: false } };
