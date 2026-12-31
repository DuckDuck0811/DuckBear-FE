import { api } from "./api";

export function getPracticeSuggestions() {
  return api("/practice/suggestions");
}

export function createPracticeSession(lessonId, mode = "LESSON", count = 5) {
  return api("/practice/sessions", {
    method: "POST",
    body: JSON.stringify({
      lessonId: Number(lessonId),
      mode,
      count: Number(count),
    }),
  });
}

export function createKcPracticeSession(kcId, count = 5, lessonId, forceGenerate = false) {
  return api("/practice/sessions/kc", {
    method: "POST",
    body: JSON.stringify({
      kcId: Number(kcId),
      count: Number(count),
      ...(lessonId ? { lessonId: Number(lessonId) } : {}),
      ...(forceGenerate ? { forceGenerate: true } : {}),
    }),
  });
}

export function answerPracticeQuestion(sessionId, questionId, selectedOptionId) {
  return api(`/practice/sessions/${encodeURIComponent(String(sessionId))}/answer`, {
    method: "POST",
    body: JSON.stringify({
      questionId: Number(questionId),
      selectedOptionId,
    }),
  });
}

export function finishPracticeSession(sessionId) {
  return api(`/practice/sessions/${encodeURIComponent(String(sessionId))}/finish`, {
    method: "POST",
  });
}

export function getPracticeSessions(limit = 10) {
  return api(`/practice/sessions?limit=${encodeURIComponent(String(limit))}`);
}

export function reportPracticeQuestion(questionId, reason) {
  return api(`/practice/questions/${encodeURIComponent(String(questionId))}/report`, {
    method: "POST",
    body: JSON.stringify(reason ? { reason } : {}),
  });
}

export function getPracticeReports({ status = "pending", page = 1, limit = 20 } = {}) {
  const query = new URLSearchParams({ status, page: String(page), limit: String(limit) });
  return api(`/practice/reports?${query}`);
}

export function resolvePracticeReport(questionId, resolution) {
  return api(`/practice/reports/${encodeURIComponent(String(questionId))}`, {
    method: "PATCH",
    body: JSON.stringify({ resolution }),
  });
}
