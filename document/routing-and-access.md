# Định tuyến và quyền truy cập

## Danh sách route

`roles` dưới đây là giá trị `meta.roles` nếu được khai báo. `—` nghĩa là route không có giới hạn role riêng trong meta; route vẫn chịu global guard.

| Đường dẫn | Giao diện | `meta.roles` | Guard |
| --- | --- | --- | --- |
| `/login` | `auth/LoginView.vue` | — | Route xác thực công khai |
| `/ops/7f3a9c/entry` | `auth/LoginView.vue` | — | Route xác thực công khai |
| `/admin/accounts` | `admin/AdminUsersView.vue` | `ADMIN` | Global guard + role |
| `/teacher/kc` | `admin/AdminKcView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/admin/kc` | Chuyển hướng đến `/teacher/kc` | — | Route redirect |
| `/forgot-password` | `auth/ForgotPasswordView.vue` | — | Route xác thực công khai |
| `/reset-password` | `auth/ResetPasswordView.vue` | — | Route xác thực công khai |
| `/register` | `auth/RegisterRoleView.vue` | — | Route xác thực công khai |
| `/register/:role(student\|teacher)` | `auth/LoginView.vue` | — | Route xác thực công khai |
| `/student` | `student/StudentDashboardView.vue` | `STUDENT` | Global guard + role |
| `/student/notebook` | `student/NotebookView.vue` | `STUDENT` | Global guard + role |
| `/student/notebook/review` | `student/NotebookReviewView.vue` | `STUDENT` | Global guard + role |
| `/student/notebook/practice/:sessionId` | `student/NotebookPracticeView.vue` | `STUDENT` | Global guard + role |
| `/student/mastery` | `student/StudentMasteryView.vue` | `STUDENT` | Global guard + role |
| `/student/path` | `student/StudentPathView.vue` | `STUDENT` | Global guard + role |
| `/student/learn/:kcId` | `student/StudentLearnKcView.vue` | `STUDENT` | Global guard + role |
| `/student/flashcards` | `student/FlashcardsView.vue` | `STUDENT` | Global guard + role |
| `/student/flashcards/decks/:id` | `student/FlashcardDeckView.vue` | `STUDENT` | Global guard + role |
| `/student/flashcards/decks/:id/review` | `student/FlashcardReviewView.vue` | `STUDENT` | Global guard + role |
| `/student/leaderboard` | `student/LeaderboardView.vue` | `STUDENT` | Global guard + role |
| `/student/assistant` | `student/AssistantView.vue` | `STUDENT` | Global guard + role |
| `/student/practice` | `student/PracticeSelectView.vue` | `STUDENT` | Global guard + role |
| `/student/practice/session/:id` | `student/PracticeSessionView.vue` | `STUDENT` | Global guard + role |
| `/profile` | `profile/ProfileView.vue` | `ADMIN`, `TEACHER`, `STUDENT` | Global guard + role |
| `/` | `books/BooksView.vue` | — | Global guard |
| `/classes` | `classes/ClassesView.vue` | — | Global guard |
| `/manual-assignments` | `classes/ClassManualAssignmentsView.vue` | `TEACHER`, `ADMIN`, `STUDENT` | Global guard + role |
| `/classes/:id` | `classes/ClassSeatMapView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/classes/:id/manual-assignments` | `classes/ClassManualAssignmentsView.vue` | `TEACHER`, `ADMIN`, `STUDENT` | Global guard + role |
| `/books/:id` | `books/BookDetailView.vue` | — | Global guard |
| `/question-bank` | `books/QuestionBankView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/assignments` | `assignments/AssignmentsView.vue` | `TEACHER`, `ADMIN`, `STUDENT` | Global guard + role |
| `/submissions` | `assignments/SubmissionsView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/submissions/:assignmentId` | `assignments/SubmissionDetailView.vue` | `TEACHER` | Global guard + role |
| `/results` | `student/AttemptHistoryView.vue` | `STUDENT` | Global guard + role |
| `/exam-bank` | `assignments/ExamBankView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/schedule` | `schedule/ScheduleView.vue` | `TEACHER`, `STUDENT` | Global guard + role |
| `/activity-log` | `assignments/ActivityLogView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/teacher/progress` | `teacher/TeacherProgressView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/teacher/mastery` | `teacher/TeacherMasteryView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/teacher/pins` | `teacher/TeacherPinsView.vue` | `TEACHER`, `ADMIN` | Global guard + role |
| `/assignments/:id/do` | `assignments/AssignmentTakeView.vue` | `STUDENT` | Global guard + role |
| `/lessons/:id` | `lessons/LessonView.vue` | — | Global guard |
| `/admin/subjects` | `admin/AdminSubjectsView.vue` | `ADMIN` | Global guard + role |
| `/admin/curriculum` | `admin/AdminCurriculumView.vue` | `ADMIN` | Global guard + role |
| `/student/mock-exam` | `student/MockExamSetupView.vue` | `STUDENT` | Global guard + role |
| `/student/mock-exam/:id` | `student/MockExamRoomView.vue` | `STUDENT` | Global guard + role |
| `/student/mock-exam/:id/result` | `student/MockExamResultView.vue` | `STUDENT` | Global guard + role |
| `/student/notes` | `student/StudentNotesView.vue` | `STUDENT` | Global guard + role |
| `/:pathMatch(.*)*` | `NotFoundView.vue` | — | Global guard |

View paths tính từ `src/views/`.

## Logic của navigation guard

Guard trong `src/router/index.js` thực hiện các bước sau:

1. Trong môi trường development, `/dev/tower-sprites` được cho qua guard.
2. Đọc `accessToken` và `user` từ localStorage. Nếu JSON của `user` không parse được, guard xem user là `null`.
3. Xác định trang đích mặc định theo role: `STUDENT` về `/student`; các role khác về `/`.
4. Các route xác thực công khai gồm `/login`, `/ops/7f3a9c/entry`, `/forgot-password`, `/reset-password` và mọi path bắt đầu bằng `/register`.
5. Route không công khai mà thiếu token chuyển về `/login`.
6. Người đã có token truy cập route xác thực công khai sẽ được chuyển về trang đích mặc định.
7. Nếu `meta.roles` không có role hiện tại, chuyển về trang đích mặc định; nếu không, cho phép tiếp tục.

```mermaid
flowchart TD
  A[Điều hướng] --> B{DEV và path là /dev/tower-sprites?}
  B -- Có --> Z[Cho qua guard]
  B -- Không --> C[Đọc token và user]
  C --> D{Route xác thực công khai?}
  D -- Không --> E{Có token?}
  E -- Không --> L[Chuyển /login]
  E -- Có --> F{meta.roles được khai báo?}
  D -- Có --> G{Có token?}
  G -- Không --> Z
  G -- Có --> H[Chuyển trang đích theo role]
  F -- Không --> Z
  F -- Có --> I{Role hợp lệ?}
  I -- Có --> Z
  I -- Không --> H
```

`meta.roles` chỉ được dùng cho role trong router; các route như `/`, `/classes`, `/books/:id` và `/lessons/:id` không khai báo role riêng nhưng vẫn cần token theo global guard.

## Ranh giới bảo mật

Guard này chỉ điều khiển giao diện và điều hướng phía trình duyệt. Nó không thay thế xác thực hoặc phân quyền phía server; API backend cần kiểm tra token, quyền của người dùng và quyền trên từng tài nguyên.

Backend áp dụng global JWT/role guards và kiểm tra quyền tài nguyên theo service; ma trận route được ghi trong [tài liệu BE](../../../BE/document/roles-and-permissions.md). `meta.roles` ở đây chỉ phản ánh khai báo frontend, không thay thế phân quyền phía server.

## Lưu ý cần đối chiếu

- `/ops/7f3a9c/entry` là route đăng nhập được khai báo công khai trong client; tên path khó đoán không phải biện pháp bảo vệ tài khoản admin.
- `/register/:role(student|teacher)` hiện trỏ đến `LoginView.vue`, không phải một view đăng ký riêng theo khai báo route.
- Với token tồn tại nhưng user thiếu hoặc sai role, fallback của guard là `/`; guard không kiểm tra tính hợp lệ của token cục bộ.
- Route wildcard Not Found cũng chịu global guard; người chưa đăng nhập được chuyển đến `/login` trước khi xem trang 404.
