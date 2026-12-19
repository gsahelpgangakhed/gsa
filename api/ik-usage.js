/* Staff only: ImageKit storage and bandwidth for the current month (uses the existing IK_PRIVATE_KEY). */
const T = require("./_ts.js");
module.exports = async function (req, res) {
  if (!T.configOk(res)) return;
  const user = await T.getUser(req);
  if (!user || !(await T.isStaff(user.id))) return T.send(res, 403, { error: "Staff only." });
  const key = process.env.IK_PRIVATE_KEY;
  if (!key) return T.send(res, 500, { error: "ImageKit key is missing in Vercel." });
  const n = new Date(), y = n.getUTCFullYear(), m = n.getUTCMonth();
  const f = function (d) { return d.toISOString().slice(0, 10); };
  const start = f(new Date(Date.UTC(y, m, 1))), end = f(new Date(Date.UTC(y, m + 1, 1)));
  try {
    const r = await fetch("https://api.imagekit.io/v1/accounts/usage?startDate=" + start + "&endDate=" + end, { headers: { Authorization: "Basic " + Buffer.from(key + ":").toString("base64") } });
    const j = await r.json();
    if (!r.ok) return T.send(res, 502, { error: j.message || "ImageKit did not answer." });
    const gb = function (v) { const x = Number(v); return x > 0 ? x : null; };
    return T.send(res, 200, {
      from: start, to: end,
      storageBytes: Number(j.mediaLibraryStorageBytes || 0), bandwidthBytes: Number(j.bandwidthBytes || 0),
      storageLimitGB: gb(process.env.IK_STORAGE_LIMIT_GB), bandwidthLimitGB: gb(process.env.IK_BANDWIDTH_LIMIT_GB)
    });
  } catch (e) { return T.send(res, 502, { error: "Could not reach ImageKit." }); }
};
