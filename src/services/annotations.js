import { api } from "./api";

export function listLessonAnnotations(lessonId) {
  return api(`/lessons/${lessonId}/annotations`);
}

export function createLessonAnnotation(lessonId, payload) {
  return api(`/lessons/${lessonId}/annotations`, {
    method: "POST",
    body: payload,
  });
}

export function updateAnnotation(annotationId, payload) {
  return api(`/annotations/${annotationId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteAnnotation(annotationId) {
  return api(`/annotations/${annotationId}`, {
    method: "DELETE",
  });
}

export function listAllAnnotations(params = {}) {
  const qs = new URLSearchParams();
  if (params.subject) qs.set("subject", params.subject);
  if (params.bookId) qs.set("bookId", String(params.bookId));
  if (params.q) qs.set("q", params.q);
  if (params.hasNote === true) qs.set("hasNote", "true");
  if (params.hasNote === false) qs.set("hasNote", "false");
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString();
  return api(`/annotations${suffix ? `?${suffix}` : ""}`);
}
