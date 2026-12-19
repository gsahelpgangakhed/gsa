/* Marks the test on the server. The answer key is sent back only after submitting. */
const T = require("./_ts.js");
module.exports = async function (req, res) {
  if (req.method !== "POST") return T.send(res, 405, { error: "Use POST." });
  if (!T.configOk(res)) return;
  const user = await T.getUser(req);
  if (!user) return T.send(res, 401, { error: "Please log in as a student." });
  const b = T.body(req), attemptId = String(b.attemptId || ""), answers = (b.answers && typeof b.answers === "object") ? b.answers : {};
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return T.send(res, 400, { error: "Attempt not found." });
  const ar = await T.svc("test_attempts?id=eq." + attemptId + "&user_id=eq." + user.id + "&select=*&limit=1");
  const at = ar.ok && ar.data && ar.data[0];
  if (!at) return T.send(res, 404, { error: "Attempt not found." });
  if (at.submitted_at) return T.send(res, 409, { error: "This test was already submitted. See My Results." });
  const tr = await T.svc("tests?id=eq." + at.test_id + "&select=marks_per_question,duration_minutes&limit=1");
  const test = (tr.data && tr.data[0]) || { marks_per_question: 1, duration_minutes: 60 };
  const qids = at.question_ids || [];
  const qr = await T.svc("test_questions?id=in.(" + qids.join(",") + ")&select=id,subject,question,options,correct,explanation");
  if (!qr.ok) return T.send(res, 500, { error: "Could not mark the test." });
  const byId = {}; (qr.data || []).forEach(function (q) { byId[q.id] = q; });
  const mpq = Number(test.marks_per_question || 1);
  let correct = 0, wrong = 0, skipped = 0; const subj = {}, review = [], clean = {};
  qids.forEach(function (id) {
    const q = byId[id]; if (!q) return;
    const s = q.subject || "General"; subj[s] = subj[s] || { correct: 0, total: 0 }; subj[s].total++;
    const a = answers[id], ok = Number.isInteger(a) && a >= 0 && a < (q.options || []).length;
    if (!ok) skipped++; else { clean[id] = a; if (a === q.correct) { correct++; subj[s].correct++; } else wrong++; }
    review.push({ id: id, subject: s, question: q.question, options: q.options, correct: q.correct, chosen: ok ? a : null, explanation: q.explanation || "" });
  });
  const score = correct * mpq, total = qids.length * mpq;
  const taken = Math.min(Math.max(0, Math.floor((Date.now() - new Date(at.started_at).getTime()) / 1000)), test.duration_minutes * 60);
  const up = await T.svc("test_attempts?id=eq." + attemptId + "&submitted_at=is.null", {
    method: "PATCH", headers: { Prefer: "return=minimal" },
    body: { submitted_at: new Date().toISOString(), score: score, total: total, correct: correct, wrong: wrong, skipped: skipped, time_taken_seconds: taken, answers: clean, subject_scores: subj }
  });
  if (!up.ok) return T.send(res, 500, { error: "Could not save the result." });
  return T.send(res, 200, { score: score, total: total, correct: correct, wrong: wrong, skipped: skipped, time_taken_seconds: taken, subject_scores: subj, review: review });
};
