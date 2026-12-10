/* Rankholder: Razorpay checkout for locked PDFs. Used by the class pages, cet.html and the Study Material pages.
   Flow: /api/create-order -> Razorpay popup -> /api/verify-payment -> /api/get-file -> download. */
(function () {
  function api(path, tk, body) {
    return fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tk }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
  }
  function loadCheckout(cb) {
    if (window.Razorpay) return cb(true);
    var s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = function () { cb(true); };
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }
  function download(m, tk, b, n) {
    fetch("/api/get-file?id=" + encodeURIComponent(m.id), { headers: { Authorization: "Bearer " + tk } })
      .then(function (r) { return r.json().then(function (j) {
        b.disabled = false;
        if (r.ok && j.url) { n.textContent = ""; location.href = j.url; return; }
        n.textContent = j.error || "Payment done, but the download failed. Tap the button again.";
      }); })
      .catch(function () { b.disabled = false; n.textContent = "Network problem. Please tap the button again."; });
  }
  window.RHPay = {
    start: function (m, tk, b, n) {
      b.disabled = true; n.textContent = "Opening payment...";
      api("/api/create-order", tk, { id: m.id }).then(function (o) {
        if (!o.ok) { b.disabled = false; n.textContent = o.j.error || "Could not start the payment."; return; }
        if (o.j.already) { download(m, tk, b, n); return; }
        loadCheckout(function (ok) {
          if (!ok) { b.disabled = false; n.textContent = "Could not load the payment window. Check your internet."; return; }
          var rz = new window.Razorpay({
            key: o.j.key, amount: o.j.amount, currency: o.j.currency, order_id: o.j.order_id,
            name: "Rankholder", description: o.j.title || m.t,
            prefill: { email: o.j.email || "" }, theme: { color: "#12143a" },
            handler: function (resp) {
              n.textContent = "Confirming payment...";
              api("/api/verify-payment", tk, {
                razorpay_order_id: resp.razorpay_order_id, razorpay_payment_id: resp.razorpay_payment_id, razorpay_signature: resp.razorpay_signature
              }).then(function (v) {
                if (v.ok) { download(m, tk, b, n); return; }
                b.disabled = false;
                n.textContent = (v.j.error || "Could not confirm the payment.") + " Payment ID: " + resp.razorpay_payment_id;
              }).catch(function () { b.disabled = false; n.textContent = "Network problem. Payment ID: " + resp.razorpay_payment_id + ". Tap the button again after a minute."; });
            },
            modal: { ondismiss: function () { b.disabled = false; n.textContent = "Payment cancelled."; } }
          });
          rz.on("payment.failed", function (r) { b.disabled = false; n.textContent = "Payment failed: " + ((r.error && r.error.description) || "please try again."); });
          if (o.j.test) n.textContent = "TEST MODE: card 4111 1111 1111 1111 or UPI success@razorpay. No real money.";
          rz.open();
        });
      }).catch(function () { b.disabled = false; n.textContent = "Network problem. Please try again."; });
    }
  };
})();
