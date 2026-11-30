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

- `stores/auth.js` khởi tạo token từ `localStorage.accessToken` và user từ `localStorage.user`; đăng nhập ghi cả hai giá trị, đăng xuất xóa chúng.
- Router đọc token và role từ localStorage. Các route xác thực được công khai; những route khác yêu cầu token và có thể áp dụng role qua `meta.roles`.
- `services/api.js` thêm `Authorization: Bearer <token>` khi có token, ngoại trừ các endpoint xác thực mà client nhận diện theo đường dẫn.
- Khi API trả 401, client phát `auth:session-expired`, xóa token và user rồi chuyển hướng đến `/login` (ngoại lệ xử lý riêng cho Google auth). `App.vue` lắng nghe sự kiện, đăng xuất store và xóa draft question bank trong bộ nhớ.
- Khi API trả 403, client ném lỗi có `status` 403; không có luồng refresh token trong API client.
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

Với học sinh, client tải thông báo ngay sau đăng nhập và làm mới theo chu kỳ 5 phút. `stores/notifications.js` lưu các thông báo cục bộ theo định danh người dùng trong localStorage; socket chỉ được ngắt khi phiên hoặc component gốc thay đổi/vòng đời kết thúc.

**TODO(BE): cần xác nhận từ repo backend** giao thức xác thực Socket.IO, quyền phát từng sự kiện, payload và chính sách lưu/làm mới thông báo có khớp với client hay không.

## Gọi API

- Base URL là `import.meta.env.VITE_API_BASE_URL`; mặc định trong client là `http://localhost:3000`.
- `src/services/api.js` cung cấp `api()` và các tiện ích `get`, `post`, `put`, `patch`, `delete`. Client gửi JSON, hỗ trợ URL tuyệt đối và `AbortSignal`.
- Không có Axios interceptor: xác thực header, chuyển lỗi mạng và xử lý status nằm trực tiếp trong hàm `api()`.
- Với response lỗi khác 401/403, client dùng `message` từ JSON nếu có; nếu không sẽ trả thông báo mặc định. Lỗi kết nối mạng được chuyển thành lỗi hiển thị bằng tiếng Việt; lỗi abort được ném tiếp.
- Các service theo domain hiện có:

| Module | Trách nhiệm chính |
| --- | --- |
| `services/assistant.js` | Tổng quan trợ lý, coach và làm mới coach. |
| `services/gamification.js` | Thông tin gamification, bảng xếp hạng và cài đặt. |
| `services/notebook.js` | Notebook, ôn tập, giải thích câu hỏi và phiên luyện tập notebook. |
| `services/practice.js` | Gợi ý, phiên luyện tập, trả lời và kết thúc phiên. |
| `services/studentDashboard.service.js` | Tải dữ liệu lớp của học sinh và kiểm tra cấu trúc response. |
| `services/questionBankState.js` | Lọc danh sách câu hỏi lưu và bản nháp ở phía client. |
| `services/wordQuestionImport.js` | Đọc và phân tích câu hỏi từ tệp Word trong trình duyệt. |
| `services/teacherProgressExport.js` | Tạo và tải bảng tính tiến độ giáo viên. |

Một số màn hình và component gọi trực tiếp `api()` cho chức năng của chúng. Hợp đồng API, quy tắc hết hạn token và mã lỗi ngoài những gì client xử lý ở trên cần được đối chiếu với backend.

**TODO(BE): cần xác nhận từ repo backend** hợp đồng response/request, mã lỗi, CORS và chính sách hết hạn token cho các endpoint đang được frontend sử dụng.
