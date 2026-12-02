import { api } from "./api";

export function getMockExamOptions() {
  return api("/mock-exam/options");
}

export function listMockExamHistory(limit = 20) {
  return api(`/mock-exam/sessions?limit=${limit}`);
}

export function createMockExamSession(payload) {
  return api("/mock-exam/sessions", {
    method: "POST",
    body: payload,
  });
}

export function getMockExamSession(sessionId) {
  return api(`/mock-exam/sessions/${sessionId}`);
}

export function saveMockExamAnswer(sessionId, questionId, payload) {
  return api(`/mock-exam/sessions/${sessionId}/answers/${questionId}`, {
    method: "PUT",
    body: payload,
  });
}

export function recordMockExamScreenEvent(sessionId, event) {
  return api(`/mock-exam/sessions/${sessionId}/screen-events`, {
    method: "POST",
    body: { event },
  });
}

export function submitMockExamSession(sessionId) {
  return api(`/mock-exam/sessions/${sessionId}/submit`, {
    method: "POST",
  });
}

export function getMockExamResult(sessionId) {
  return api(`/mock-exam/sessions/${sessionId}/result`);
}
