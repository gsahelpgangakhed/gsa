/* Starts (or resumes) a test. Checks login, active subscription and the 2-tests-per-day rule on the server.
   Sends the questions WITHOUT the answers. */
const T = require("./_ts.js");
module.exports = async function (req, res) {
  if (req.method !== "POST") return T.send(res, 405, { error: "Use POST." });
  if (!T.configOk(res)) return;
  const user = await T.getUser(req);
  if (!user) return T.send(res, 401, { error: "Please log in as a student." });
  const testId = String(T.body(req).testId || "");
  if (!/^[0-9a-f-]{36}$/i.test(testId)) return T.send(res, 400, { error: "Test not found." });
  const sub = await T.activeSub(user.id);
  if (!sub) return T.send(res, 402, { error: "Test Series subscription is not active. Subscribe for Rs " + T.PRICE_INR + " to play tests." });
  const tr = await T.svc("tests?id=eq." + testId + "&active=eq.true&select=*&limit=1");
  const test = tr.ok && tr.data && tr.data[0];
  if (!test) return T.send(res, 404, { error: "Test not found." });
  const day = T.istDay();
  const mine = await T.svc("test_attempts?user_id=eq." + user.id + "&day_ist=eq." + day + "&select=id,test_id,started_at,submitted_at,question_ids");
  if (!mine.ok) return T.send(res, 500, { error: "Could not check today's tests." });
  const open = (mine.data || []).find(function (a) { return a.test_id === testId && !a.submitted_at; });
  let attemptId, qids, startedAt;
  if (open) { attemptId = open.id; qids = open.question_ids || []; startedAt = open.started_at; }
  else {
    if ((mine.data || []).length >= T.DAILY_LIMIT) return T.send(res, 429, { error: "You have already used " + T.DAILY_LIMIT + " tests today. Come back tomorrow.", used: (mine.data || []).length });
    const qr = await T.svc("test_questions?test_id=eq." + testId + "&select=id");
    let ids = (qr.ok && qr.data ? qr.data : []).map(function (q) { return q.id; });
    if (!ids.length) return T.send(res, 404, { error: "Questions for this test are not added yet." });
    T.shuffle(ids);
    if (test.question_count && ids.length > test.question_count) ids = ids.slice(0, test.question_count);
    qids = ids; startedAt = new Date().toISOString();
    const ins = await T.svc("test_attempts", {
      method: "POST", headers: { Prefer: "return=representation" },
      body: { user_id: user.id, test_id: testId, started_at: startedAt, day_ist: day, total: ids.length * Number(test.marks_per_question || 1), question_ids: ids }
    });
    if (!ins.ok || !ins.data || !ins.data[0]) {
      if (JSON.stringify(ins.data || "").indexOf("DAILY_LIMIT") >= 0) return T.send(res, 429, { error: "You have already used " + T.DAILY_LIMIT + " tests today. Come back tomorrow." });
      return T.send(res, 500, { error: "Could not start the test." });
    }
    attemptId = ins.data[0].id;
  }
  const qq = await T.svc("test_questions?id=in.(" + qids.join(",") + ")&select=id,subject,question,options");
  if (!qq.ok) return T.send(res, 500, { error: "Could not load the questions." });
  const byId = {}; (qq.data || []).forEach(function (q) { byId[q.id] = q; });
  const questions = qids.map(function (id) { return byId[id]; }).filter(Boolean);
  const total = test.duration_minutes * 60;
  const left = Math.max(0, total - Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000));
  return T.send(res, 200, {
    attemptId: attemptId, resumed: !!open, remaining_seconds: left,
    test: { id: test.id, title: test.title, duration_minutes: test.duration_minutes, marks_per_question: Number(test.marks_per_question || 1), question_count: questions.length },
    questions: questions
  });
};
