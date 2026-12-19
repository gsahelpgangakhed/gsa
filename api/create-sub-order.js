/* Creates a Razorpay order for the Test Series subscription (Rs 100 for 30 days, one-time payment). */
const T = require("./_ts.js");
module.exports = async function (req, res) {
  if (req.method !== "POST") return T.send(res, 405, { error: "Use POST." });
  if (!T.configOk(res)) return;
  if (!T.RZP_ID || !T.RZP_SECRET) return T.send(res, 500, { error: "Payment is not set up yet (Razorpay keys missing in Vercel)." });
  const user = await T.getUser(req);
  if (!user) return T.send(res, 401, { error: "Please log in first." });
  try {
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(T.RZP_ID + ":" + T.RZP_SECRET).toString("base64") },
      body: JSON.stringify({
        amount: T.PRICE_INR * 100, currency: "INR",
        receipt: ("ts_" + user.id.slice(0, 8) + "_" + Date.now()).slice(0, 40),
        notes: { user_id: user.id, plan: "testseries" }
      })
    });
    const o = await r.json();
    if (!r.ok || !o.id) return T.send(res, 502, { error: (o.error && o.error.description) || "Could not start the payment." });
    return T.send(res, 200, { orderId: o.id, amount: o.amount, currency: o.currency, keyId: T.RZP_ID, days: T.SUB_DAYS, price: T.PRICE_INR });
  } catch (e) { return T.send(res, 502, { error: "Could not reach Razorpay." }); }
};
