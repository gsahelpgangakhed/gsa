# Razorpay setup (Test mode first)

## Files added
- `api/_rzp.js` shared helpers
- `api/create-order.js` creates the Razorpay order (price comes from `materials.price_inr`)
- `api/verify-payment.js` checks the signature + asks Razorpay if the payment is captured, then writes `purchases`
- `api/razorpay-webhook.js` backup: unlocks the PDF even if the student closes the browser after paying
- `rh-pay.js` the payment popup code used by all pages with locked PDFs (copied to `dist/` by `scripts/build.js`)

## Vercel Environment Variables (Settings > Environment Variables, then Redeploy)
| Name | Value |
|---|---|
| `RAZORPAY_KEY_ID` | `rzp_test_...` (Razorpay Dashboard > Test Mode > Account & Settings > API Keys) |
| `RAZORPAY_KEY_SECRET` | secret shown once when the key is generated |
| `RAZORPAY_WEBHOOK_SECRET` | any strong text you choose; paste the SAME text in the Razorpay webhook form |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Project Settings > API > service_role key (server only) |
Existing: `SB_URL`, `SB_KEY`, `IK_PUBLIC_KEY`, `IK_PRIVATE_KEY`.

## Razorpay Webhook (Test mode)
Dashboard > Test Mode > Account & Settings > Webhooks > Add: URL `https://YOUR-DOMAIN/api/razorpay-webhook`, Secret = `RAZORPAY_WEBHOOK_SECRET`, tick `payment.captured`.

## Supabase
Run `supabase-materials-pdf.sql` once (creates `purchases` table). Nothing else.

## Test
Log in as student, tap a locked PDF (not "Free"), pay with card `4111 1111 1111 1111` (any future expiry, any CVV, OTP 1234 if asked) or UPI `success@razorpay`. The PDF should download, and a row appears in Supabase > `purchases`.

## Going live later
Only change the 2 Razorpay keys (`rzp_live_...`) and create the webhook again in Live mode. No code change.
