import api from './api';

export const kcService = {
  listKcs(params = {}) {
    const query = new URLSearchParams(params).toString();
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
    return api.get(
      `/kc/dashboard/teacher/classes/${classId}/students/${studentId}`,
    );
  },
};
