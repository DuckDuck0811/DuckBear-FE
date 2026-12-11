import api from './api';

export const kcService = {
  listKcs(params = {}) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== null),
    ).toString();
    return api.get(`/kc${query ? `?${query}` : ''}`);
  },
  createKc(payload) {
    return api.post('/kc', payload);
  },
  updateKc(id, payload) {
    return api.patch(`/kc/${id}`, payload);
  },
  deleteKc(id) {
    return api.delete(`/kc/${id}`);
  },
  attachToLesson(lessonId, kcs) {
    return api.put(`/kc/lessons/${lessonId}`, { kcs });
  },
  attachToQuestion(questionId, kcs) {
    return api.put(`/kc/questions/${questionId}`, { kcs });
  },
  getStudentDashboard() {
    return api.get('/kc/dashboard/student/me');
  },
  getTeacherClassDashboard(classId) {
    return api.get(`/kc/dashboard/teacher/classes/${classId}`);
  },
  getTeacherStudentDetail(classId, studentId) {
    return api.get(`/kc/dashboard/teacher/classes/${classId}/students/${studentId}`);
  },
  getStudentPath() {
    return api.get('/kc/path/student/me');
  },
  getStudentLearnKc(kcId) {
    return api.get(`/kc/path/student/me/learn/${kcId}`);
  },
  recordPathEvent(kcId, action) {
    return api.post('/kc/path/student/me/events', { kcId, action });
  },
  listClassPins(classId) {
    return api.get(`/kc/path/pins/classes/${classId}`);
  },
  createPin(payload) {
    return api.post('/kc/path/pins', payload);
  },
  deletePin(id) {
    return api.delete(`/kc/path/pins/${id}`);
  },
};
