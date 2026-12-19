// Step 1 of payment: student clicks the locked PDF. This creates a Razorpay order for that PDF.
// The price always comes from the database (materials.price_inr), never from the browser.
const Z = require("./_rzp");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }
  const e = Z.env();
  if (!Z.ready(e)) { res.status(500).json({ error: "Payment is not set up on the server yet." }); return; }
  const jwt = Z.bearer(req);
  if (!jwt) { res.status(401).json({ error: "Please log in to continue." }); return; }
  const id = String(Z.readBody(req).id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) { res.status(400).json({ error: "Bad file id." }); return; }
  try {
    // login check and file lookup run at the same time (was one after the other)
    const [user, m] = await Promise.all([Z.getUser(e, jwt), Z.getMaterial(e, jwt, id)]);
    if (!user) { res.status(401).json({ error: "Session expired. Please log in again." }); return; }
    const a = { user, jwt };
    if (!m) { res.status(404).json({ error: "File not found." }); return; }
    if (!["pdf","ppt","pptx"].includes(m.file_type) || m.is_free) { res.status(200).json({ already: true }); return; }
    if (await Z.alreadyBought(e, a.user.id, id)) { res.status(200).json({ already: true }); return; }
    const price = Number(m.price_inr) || 50;
    const o = await Z.rzp(e, "POST", "/v1/orders", {
      amount: price * 100, currency: "INR",
      receipt: ("rh_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 40),
      notes: { user_id: a.user.id, material_id: id }
    });
    if (!o.ok || !o.j.id) { res.status(502).json({ error: "Razorpay could not create the order. " + ((o.j.error && o.j.error.description) || "") }); return; }
    res.status(200).json({
      order_id: o.j.id, amount: o.j.amount, currency: o.j.currency, key: e.keyId,
      test: e.keyId.indexOf("rzp_test_") === 0, title: m.title, email: a.user.email || ""
    });
  } catch (x) { res.status(500).json({ error: "Something went wrong. Please try again." }); }
};
