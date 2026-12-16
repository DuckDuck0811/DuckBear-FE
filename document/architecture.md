# Kiến trúc frontend

## Các lớp phía client

```mermaid
flowchart LR
  V[Views] --> C[Components]
  V --> CO[Composables]
  C --> CO
  CO --> S[Pinia stores]
  V --> S
  S --> SV[Domain services]
  V --> SV
  C --> SV
  V --> API[services/api.js]
  SV --> API
  API --> BE[Backend API]
```

Đây là các đường đi phổ biến, không phải quy tắc bắt buộc cho mọi màn hình: một số view và component gọi trực tiếp `api()` thay vì đi qua store hoặc service theo domain. API client dùng `fetch`.

## Khởi động ứng dụng

`src/main.js` tạo ứng dụng Vue và đăng ký Pinia, router, vue-i18n, Vuetify trước khi mount vào `#app`. `App.vue` hiển thị `RouterView`, chatbot và thông báo XP; đồng thời theo dõi phiên đăng nhập để quản lý Socket.IO.

## Phiên đăng nhập và xác thực phía client

- `stores/auth.js` khởi tạo access token, refresh token và user từ `localStorage`; đăng nhập ghi các giá trị này, đăng xuất xóa chúng.
- Router đọc token và role từ localStorage. Các route xác thực được công khai; những route khác yêu cầu token và có thể áp dụng role qua `meta.roles`.
- `services/api.js` thêm `Authorization: Bearer <token>` khi có token, ngoại trừ các endpoint xác thực mà client nhận diện theo đường dẫn.
- Khi API trả 401 cho endpoint không phải auth, `services/api.js` thử xoay refresh token một lần, rồi gửi lại request. Refresh được gom trong cùng một promise và dùng Web Locks nếu trình duyệt hỗ trợ. Token mới được phát qua `auth:token-refreshed` để `App.vue` đồng bộ auth store. Nếu backend từ chối refresh hoặc không có refresh token, client phát `auth:session-expired`, xóa thông tin phiên và chuyển đến `/login`; lỗi kết nối khi refresh được báo riêng. Luồng Google auth có xử lý riêng.
- Khi API trả 403, client ném lỗi có `status` 403 và message từ backend nếu có.
- Ngôn ngữ được lưu riêng trong `localStorage.locale`; xem [i18n và UI](./i18n-and-ui.md).

> Token trong localStorage có thể được JavaScript phía trang truy cập. Route guard frontend chỉ phục vụ điều hướng và trải nghiệm; backend phải xác thực token và quyền trên từng API.

## Socket.IO và thông báo

`App.vue` tải động `socket.io-client` khi có token và role `STUDENT`, `TEACHER` hoặc `ADMIN`. Kết nối đến origin của `API_BASE_URL`, truyền token qua `auth` và bật tự kết nối lại.

| Sự kiện nhận từ socket | Role trong client | Xử lý |
| --- | --- | --- |
| `classes.join-request` | `TEACHER`, `ADMIN` | Thêm thông báo và phát `classes:refresh`. |
| `classes.assignment-activity` | `TEACHER`, `ADMIN` | Phát `activity-log:assignment-event` kèm dữ liệu sự kiện. |
| `classes.assignment-reminder` | `STUDENT` | Thêm thông báo nhắc bài. |
| `connect` | Mọi role đã kết nối | Phát `activity-log:reconnected`. |

Client gửi access token trong `handshake.auth.token`; backend xác thực token và đưa socket vào room theo user/teacher. Backend phát các sự kiện trên khi có yêu cầu tham gia, hoạt động assignment hoặc nhắc assignment. Với học sinh, client tải notification từ API sau đăng nhập và làm mới mỗi 5 phút; socket reminder được thêm vào cache local. `stores/notifications.js` lưu cache theo owner trong localStorage. Socket được khởi tạo lại khi token/role/user đổi và bị ngắt khi phiên hoặc component gốc kết thúc. Xem [BE architecture](../../../BE/document/architecture.md) và [reminders](./features/06-reminders.md) để biết luồng phía server.

## Gọi API

- Base URL là `import.meta.env.VITE_API_BASE_URL`; mặc định trong client là `http://localhost:3000`.
- `src/services/api.js` cung cấp `api()` và các tiện ích `get`, `post`, `put`, `patch`, `delete`. Client gửi JSON, hỗ trợ URL tuyệt đối và `AbortSignal`.
- Không có Axios interceptor: xác thực header, chuyển lỗi mạng và xử lý status nằm trực tiếp trong hàm `api()`.
- Với response lỗi khác 401/403, client dùng `message` từ JSON nếu có; nếu không sẽ trả thông báo mặc định. Lỗi kết nối mạng được chuyển thành lỗi hiển thị bằng tiếng Việt; lỗi abort được ném tiếp.
- Các request SSE sinh câu hỏi hiện gọi `fetch` trực tiếp để đọc stream, tự gắn access token và parse các event theo giao thức của endpoint; chúng không đi qua `api()`.
- Các service theo domain hiện có:

| Module | Trách nhiệm chính |
| --- | --- |
| `services/assistant.js` | Tổng quan trợ lý, coach và làm mới coach. |
| `services/annotations.js` | Ghi chú và highlight trong lesson. |
| `services/flashcards.js` | Deck, cards, session ôn tập và review. |
| `services/gamification.js` | Thông tin gamification, bảng xếp hạng và cài đặt. |
| `services/kc.service.js` | KC, mastery, learning path và thao tác cột mốc của giáo viên. |
| `services/mockExam.js` | Cấu hình, session, câu trả lời và kết quả thi thử. |
| `services/notebook.js` | Notebook, ôn tập, giải thích câu hỏi và phiên luyện tập notebook. |
| `services/practice.js` | Gợi ý, phiên luyện tập, trả lời và kết thúc phiên. |
| `services/studentDashboard.service.js` | Tải dữ liệu lớp của học sinh và kiểm tra cấu trúc response. |
| `services/questionBankState.js` | Lọc danh sách câu hỏi lưu và bản nháp ở phía client. |
| `services/wordQuestionImport.js` | Đọc và phân tích câu hỏi từ tệp Word trong trình duyệt. |
| `services/teacherProgressExport.js` | Tạo và tải bảng tính tiến độ giáo viên. |

Một số màn hình và component gọi trực tiếp `api()` cho chức năng của chúng. Hợp đồng API, quy tắc hết hạn token và mã lỗi ngoài những gì client xử lý ở trên cần được đối chiếu với backend.

## Ngân hàng câu hỏi và sinh câu hỏi

`QuestionBankSection.vue` tải câu hỏi theo lesson và gọi `POST /lessons/:lessonId/questions/generate/stream` bằng `fetch` để nhận các sự kiện SSE `question`, `progress` và `generation-error`. Mỗi câu mới được đưa vào `questionBank` Pinia store dưới dạng draft gắn với user và lesson; giáo viên có thể sửa, xóa, lưu từng câu hoặc lưu tất cả. Draft chỉ nằm trong bộ nhớ, không tồn tại sau khi tải lại trang; FE xóa draft khi nhận sự kiện session hết hạn. FE không nhận hay lưu `sourceEvidence`; backend dùng trích đoạn nguồn để lọc câu sinh ra. Xem [BE architecture](../../../BE/document/architecture.md#sinh-câu-hỏi-ngân-hàng-theo-phạm-vi-bài-học) để biết quy tắc phạm vi và giới hạn kiểm chứng.

Hợp đồng endpoint hiện hành được ghi trong [BE API reference](../../../BE/document/api-reference.md); quyền thực tế luôn do backend kiểm tra.
