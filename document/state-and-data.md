# State và dữ liệu

## Pinia stores

| Store | Mục đích / state chính | Actions và getters chính |
| --- | --- | --- |
| `auth` | Token và user; khởi tạo từ `localStorage`. | `login`, `register`, Google login/register, các bước reset mật khẩu, `setUser`, `logout`; getters `isLoggedIn`, `isTeacher`. |
| `app` | State phiên đơn giản gồm `accessToken` và `user`. | `setSession`, `clearSession`. Store này tồn tại song song với `auth`; không thay thế `auth`. |
| `studentDashboard` | Lớp, yêu cầu tham gia, trạng thái tải/lỗi. | `load`; getter `pendingRequests`. Response được kiểm tra bởi `schemas/studentDashboard.schema.js`. |
| `assistant` | Overview, coach, trạng thái tải và lỗi riêng cho từng thao tác. | `loadOverview`, `loadCoach`, `triggerRefresh`. |
| `gamification` | Dữ liệu người dùng, trạng thái tải/lỗi, hàng đợi toast. | `loadMe`, `pushToast`, `shiftToast`, `notifyXp`. |
| `flashcards` | Stats và danh sách deck; state cards/session chủ yếu do view nắm. | `loadStats`, `loadDecks`, `createDeck`, `updateDeck`, `deleteDeck`, `createFromLesson`. |
| `notebook` | Thống kê notebook và trạng thái tải/đã tải. | `loadSummary`. |
| `notifications` | Thông báo theo chủ sở hữu hiện tại. | `setOwner`, `add`, `refresh`, `dismiss`, `markAllRead`, `persist`; getter `count`. |
| `practice` | Gợi ý, phiên gần đây/hiện tại, đáp án, kết quả và trạng thái xử lý. | `loadSuggestions`, `loadSessions`, `startSession`, `submitAnswer`, `finish`, `reportQuestion`, `resetSession`. |
| `questionBank` | Drafts trong bộ nhớ theo user và lesson. | `setDrafts`, `updateDraft`, `removeDraft`, `clearLesson`, `clearAllDrafts`; getters `draftsFor`, `hasPendingDrafts`. |
| `schedule` | Không lưu state riêng; lọc sự kiện theo hạn. | Getter `dueWithinSevenDays`, `upcomingAssignments`; hàm lọc deadline được export từ module. |

Store `auth` là nơi router, header và các màn hình dùng để đọc thông tin người dùng. `app` cũng có state phiên riêng; kiểm tra call site trước khi chọn store để tránh giả định hai store được đồng bộ hoàn toàn.

## Services và tiện ích dùng chung

| Module | Khi nào dùng |
| --- | --- |
| `services/api.js` | Gọi API HTTP qua `fetch`, dùng các helper method có sẵn; đây cũng là client chính được nhiều view/component gọi trực tiếp. |
| `services/assistant.js` | Đọc overview/coach hoặc yêu cầu làm mới coach. |
| `services/gamification.js` | Đọc hồ sơ, leaderboard và cập nhật cấu hình leaderboard. |
| `services/annotations.js` | Tạo, liệt kê, cập nhật và xóa ghi chú/highlight bài học. |
| `services/flashcards.js` | Gọi API deck/card/session/review; `listFlashcardDecks(subject)` thêm query `subject` khi lọc. |
| `services/mockExam.js` | Tạo cấu hình thi thử, tải session, lưu câu trả lời và kết thúc bài thi. |
| `config/subjects.config.js` | Lấy danh mục chuẩn từ BE và tạo lựa chọn môn dùng chung cho BooksView/Flashcards/LessonView. |
| `services/notebook.js` | Đọc notebook, thống kê, phiên ôn tập; tạo, trả lời và kết thúc notebook practice. |
| `services/practice.js` | Gợi ý luyện tập và thao tác với practice session. |
| `services/studentDashboard.service.js` | Tải dashboard lớp học sinh và parse response bằng schema. |
| `services/questionBankState.js` | Lọc saved questions và drafts ở phía client; không gọi API. |
| `services/api.js` | HTTP qua `fetch`, gắn access token, xoay refresh token và chuẩn hóa lỗi; không xử lý SSE tổng quát. |
| `services/wordQuestionImport.js` | Phân tích file Word thành câu hỏi ở phía trình duyệt. |
| `services/teacherProgressExport.js` | Tạo và tải workbook tiến độ giáo viên ở phía trình duyệt. |
| `services/kc.service.js` | Đọc dashboard mức độ thành thạo và lộ trình học; tải nội dung kiến thức, ghi sự kiện tương tác và quản lý cột mốc lộ trình của lớp. |

Các màn hình quản lý lớp, sách, bài tập, hồ sơ và một số tính năng khác gọi trực tiếp `api()`; không phải mọi domain đều có service riêng.

## Composables

| Composable | Dùng cho |
| --- | --- |
| `useAssignmentSession` | Tải bài làm, quản lý câu trả lời, thời gian, lưu draft và nộp bài; dùng trong `AssignmentTakeView`. |
| `useCountdown` | Đồng hồ đếm ngược và thời gian chờ gửi lại OTP. |
| `useNotebookPractice` | Tạo notebook practice, trạng thái đang tạo/lỗi và điều hướng đến session. |
| `usePasswordStrength` | Tính tiêu chí, điểm, nhãn, màu và điều kiện hợp lệ của mật khẩu. |
| `useStudentSchedule` | Chuẩn hóa và lọc sự kiện lịch học sinh, nhóm theo ngày/tuần/tháng và theo lớp. |

## Cấu trúc và quy ước hiện tại

```text
src/
├── components/<domain>/   # Thành phần giao diện theo tính năng
├── composables/           # Logic Composition API có thể tái sử dụng
├── config/                # Cấu hình tính năng
├── i18n/                  # Cấu hình i18n và locales
├── layouts/               # Layout dùng lại giữa các view
├── plugins/               # Cấu hình plugin, hiện có Vuetify
├── router/                # Route và navigation guard
├── schemas/               # Kiểm tra/chuẩn hóa dữ liệu response
├── services/              # API theo domain và tiện ích dữ liệu
├── stores/                # Pinia stores
├── utils/                 # Hàm tiện ích thuần
└── views/<domain>/        # Trang gắn với route
```

Tên view theo `<Feature>View.vue`; composables theo `use<Feature>.js`; stores theo `<domain>.js` và export `use<Domain>Store`; service modules theo domain hoặc tác vụ. JavaScript ES modules và import tương đối là pattern hiện tại.

## Thêm trang và route

1. Tạo view trong `src/views/<domain>/`; đặt component dùng lại trong `src/components/<domain>/`.
2. Thêm route lazy-loaded vào mảng `routes` ở `src/router/index.js`.
3. Nếu trang giới hạn role, khai báo `meta: { roles: [...] }`. Guard đã có sẵn; không tạo guard riêng khi không cần.
4. Gọi dữ liệu qua service domain phù hợp hoặc `api()` theo pattern của màn hình tương tự. Thêm service riêng nếu có logic endpoint/domain dùng chung.
5. Thêm key hiển thị vào cả hai locale `src/i18n/locales/vi.json` và `en.json`.
6. Thêm test cho logic mới trong file `*.test.js` phù hợp; thêm hoặc cập nhật Playwright spec nếu hành vi cần được kiểm tra qua luồng trình duyệt.

## Thêm service

1. Kiểm tra service/helper đang có để tái sử dụng thay vì tạo API client mới.
2. Thêm module trong `src/services/` theo domain; dùng `api()` từ `services/api.js` cho request HTTP.
3. Đưa thao tác gọi dữ liệu vào store khi state/actions cần được chia sẻ giữa nhiều consumer; nếu chỉ phục vụ một màn hình, theo pattern hiện tại có thể gọi service hoặc `api()` trực tiếp.
4. Thêm test gần module nếu có logic thuần có thể kiểm thử; giữ endpoint/backend contract chưa xác minh dưới dạng **TODO(BE): cần xác nhận từ repo backend**.
