import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/login",
    name: "login",
    component: () => import("../views/auth/LoginView.vue"),
  },
  {
    path: "/ops/7f3a9c/entry",
    name: "admin-login",
    component: () => import("../views/auth/LoginView.vue"),
  },
  {
    path: "/admin/subjects",
    name: "admin-subjects",
    component: () => import("../views/admin/AdminSubjectsView.vue"),
    meta: { roles: ["ADMIN"] },
  },
  {
    path: "/admin/curriculum",
    name: "admin-curriculum-management",
    component: () => import("../views/admin/AdminCurriculumView.vue"),
    meta: { roles: ["ADMIN"] },
  },
  {
    path: "/admin/accounts",
    name: "admin-accounts",
    component: () => import("../views/admin/AdminUsersView.vue"),
    meta: { roles: ["ADMIN"] },
  },
  {
    path: "/teacher/kc",
    name: "kc-management",
    component: () => import("../views/admin/AdminKcView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/admin/kc",
    redirect: "/teacher/kc",
  },
  {
    path: "/student/mastery",
    name: "student-mastery",
    component: () => import("../views/student/StudentMasteryView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/path",
    name: "student-path",
    component: () => import("../views/student/StudentPathView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/learn/:kcId",
    name: "student-learn-kc",
    component: () => import("../views/student/StudentLearnKcView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/teacher/mastery",
    name: "teacher-mastery",
    component: () => import("../views/teacher/TeacherMasteryView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/teacher/pins",
    name: "teacher-pins",
    component: () => import("../views/teacher/TeacherPinsView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/forgot-password",
    name: "forgot-password",
    component: () => import("../views/auth/ForgotPasswordView.vue"),
  },
  {
    path: "/reset-password",
    name: "reset-password",
    component: () => import("../views/auth/ResetPasswordView.vue"),
  },
  {
    path: "/register",
    name: "register",
    component: () => import("../views/auth/RegisterRoleView.vue"),
  },
  {
    path: "/register/:role(student|teacher)",
    name: "register-form",
    component: () => import("../views/auth/LoginView.vue"),
  },
  {
    path: "/student",
    name: "student-dashboard",
    component: () => import("../views/student/StudentDashboardView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/notebook",
    name: "student-notebook",
    component: () => import("../views/student/NotebookView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/notebook/review",
    name: "student-notebook-review",
    component: () => import("../views/student/NotebookReviewView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/notebook/practice/:sessionId",
    name: "student-notebook-practice",
    component: () => import("../views/student/NotebookPracticeView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/flashcards",
    name: "student-flashcards",
    component: () => import("../views/student/FlashcardsView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/flashcards/decks/:id",
    name: "student-flashcard-deck",
    component: () => import("../views/student/FlashcardDeckView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/flashcards/decks/:id/review",
    name: "student-flashcard-review",
    component: () => import("../views/student/FlashcardReviewView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/mock-exam",
    name: "student-mock-exam",
    component: () => import("../views/student/MockExamSetupView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/mock-exam/:id",
    name: "student-mock-exam-room",
    component: () => import("../views/student/MockExamRoomView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/mock-exam/:id/result",
    name: "student-mock-exam-result",
    component: () => import("../views/student/MockExamResultView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/notes",
    name: "student-notes",
    component: () => import("../views/student/StudentNotesView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/leaderboard",
    name: "student-leaderboard",
    component: () => import("../views/student/LeaderboardView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/assistant",
    name: "student-assistant",
    component: () => import("../views/student/AssistantView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/practice",
    name: "student-practice",
    component: () => import("../views/student/PracticeSelectView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/student/practice/session/:id",
    name: "student-practice-session",
    component: () => import("../views/student/PracticeSessionView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/profile",
    name: "profile",
    component: () => import("../views/profile/ProfileView.vue"),
    meta: { roles: ["ADMIN", "TEACHER", "STUDENT"] },
  },
  {
    path: "/",
    name: "books",
    component: () => import("../views/books/BooksView.vue"),
  },
  {
    path: "/classes",
    name: "classes",
    component: () => import("../views/classes/ClassesView.vue"),
  },
  {
    path: "/manual-assignments",
    name: "manual-assignments",
    component: () => import("../views/classes/ClassManualAssignmentsView.vue"),
    meta: { roles: ["TEACHER", "ADMIN", "STUDENT"] },
  },
  {
    path: "/classes/:id",
    name: "class-detail",
    component: () => import("../views/classes/ClassSeatMapView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/classes/:id/manual-assignments",
    name: "class-manual-assignments",
    component: () => import("../views/classes/ClassManualAssignmentsView.vue"),
    meta: { roles: ["TEACHER", "ADMIN", "STUDENT"] },
  },
  {
    path: "/books/:id",
    name: "book-detail",
    component: () => import("../views/books/BookDetailView.vue"),
  },
  {
    path: "/question-bank",
    name: "question-bank",
    component: () => import("../views/books/QuestionBankView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/assignments",
    name: "assignments",
    component: () => import("../views/assignments/AssignmentsView.vue"),
    meta: { roles: ["TEACHER", "ADMIN", "STUDENT"] },
  },
  {
    path: "/submissions",
    name: "submissions",
    component: () => import("../views/assignments/SubmissionsView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/submissions/:assignmentId",
    name: "submission-detail",
    component: () => import("../views/assignments/SubmissionDetailView.vue"),
    meta: { roles: ["TEACHER"] },
  },
  {
    path: "/results",
    name: "results",
    component: () => import("../views/student/AttemptHistoryView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/exam-bank",
    name: "exam-bank",
    component: () => import("../views/assignments/ExamBankView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/schedule",
    name: "schedule",
    component: () => import("../views/schedule/ScheduleView.vue"),
    meta: { roles: ["TEACHER", "STUDENT"] },
  },
  {
    path: "/activity-log",
    name: "activity-log",
    component: () => import("../views/assignments/ActivityLogView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/teacher/reports",
    name: "teacher-reports",
    component: () => import("../views/teacher/PracticeReportsView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/teacher/progress",
    name: "teacher-progress",
    component: () => import("../views/teacher/TeacherProgressView.vue"),
    meta: { roles: ["TEACHER", "ADMIN"] },
  },
  {
    path: "/assignments/:id/do",
    name: "assignment-take",
    component: () => import("../views/assignments/AssignmentTakeView.vue"),
    meta: { roles: ["STUDENT"] },
  },
  {
    path: "/lessons/:id",
    name: "lesson-detail",
    component: () => import("../views/lessons/LessonView.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("../views/NotFoundView.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard
router.beforeEach((to) => {
  if (import.meta.env.DEV && to.path === "/dev/tower-sprites") return true;

  const token = localStorage.getItem("accessToken");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }
  const landingPath =
    user?.role === "STUDENT"
      ? "/student"
      : user?.role === "TEACHER"
        ? "/"
        : "/";

  const publicAuthRoute =
    to.path === "/login" ||
    to.path === "/ops/7f3a9c/entry" ||
    to.path === "/forgot-password" ||
    to.path === "/reset-password" ||
    to.path.startsWith("/register");

  if (!publicAuthRoute && !token) {
    return "/login";
  } else if (
    publicAuthRoute && token
  ) {
    return landingPath;
  } else if (to.meta.roles && !to.meta.roles.includes(user?.role)) {
    return landingPath;
  }
  return true;
});

export default router;
