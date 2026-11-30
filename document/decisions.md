# Quyết định kỹ thuật và giới hạn đã biết

Các lựa chọn dưới đây được suy ra từ implementation hiện có; không khẳng định đây là quyết định được ghi nhận trong một ADR riêng.

## Lựa chọn quan sát được

| Bối cảnh | Lựa chọn trong code | Đánh đổi |
| --- | --- | --- |
| Xây giao diện SPA | Vue 3 với Composition API và Vite 8. | Giao diện được render phía client; static host cần trả `index.html` cho deep link. |
| Component UI và theme | Vuetify đăng ký component/directive tập trung, có light/dark theme và defaults dùng chung. | Dùng component ecosystem nhất quán; cấu hình hiện đăng ký toàn bộ exports thay vì chọn component theo trang. Dark theme được khai báo nhưng chưa thấy luồng đổi theme. |
| State dùng chung | Pinia stores chia theo domain. | State/action dùng được giữa các view; một số luồng vẫn gọi service/API trực tiếp nên cách quản lý data không hoàn toàn đồng nhất. |
| Điều hướng | Vue Router dùng `createWebHistory()` và lazy import cho các view. | URL gọn và route-level lazy loading; cần SPA fallback trên static host. |
| Gọi API | Client chung dựa trên native `fetch`, với helper method và xử lý lỗi trong `services/api.js`. | Không thêm HTTP client riêng; auth/header/error behavior do ứng dụng tự duy trì. Một số màn hình gọi API trực tiếp. |
| Lưu phiên | `accessToken` và `user` lưu trong localStorage. | Phiên tồn tại sau reload; JavaScript cùng origin có thể đọc token. |
| Ngôn ngữ | vue-i18n Composition API với `vi` và `en`, mặc định/fallback về `vi`; lựa chọn lưu trong localStorage. | Đổi locale được giữ qua lần mở sau; message phải được duy trì ở cả hai locale. |
| Cập nhật realtime | Socket.IO client tải động trong `App.vue`, chỉ kết nối với role hỗ trợ. | Tránh kết nối khi chưa đăng nhập; cần backend duy trì cùng auth/event contract và xử lý kết nối lại. |
| Một số tiện ích trình duyệt | Import Word và export workbook được thực hiện trong browser. | Không cần API riêng cho thao tác chuyển đổi/tải tệp; khả năng xử lý phụ thuộc bộ nhớ và môi trường trình duyệt. |

## Known limitations

### Bảo mật và phiên

- Token trong localStorage có thể bị đọc nếu JavaScript cùng origin bị thực thi ngoài ý muốn; cần bảo vệ khỏi XSS và không xem localStorage là ranh giới bảo mật.
- Guard chỉ kiểm tra token tồn tại và `user.role` đã lưu ở client; nó không xác thực token hoặc bảo vệ API. Backend phải enforce quyền.
- `/ops/7f3a9c/entry` là route public vào `LoginView`; đường dẫn khó đoán không thay thế authentication, authorization hay các kiểm soát backend.
- `stores/auth.js` và `stores/app.js` cùng giữ state phiên với hành vi khác nhau. Cần tránh giả định hai store luôn đồng bộ.

### Tính nhất quán API

- API dùng hai biến base URL: `VITE_API_BASE_URL` cho client chung và `VITE_API_URL` cho một request keepalive trong `LessonView.vue`.
- Request keepalive đó đọc `localStorage.token`, trong khi auth store/API client lưu và đọc `accessToken`. Vì vậy header Authorization của request này có thể thiếu sau khi đăng nhập theo luồng thông thường.
- `practice` store chuyển lỗi khi tải gợi ý/session thành mảng rỗng; `notebook` store bỏ qua lỗi tải summary và `notifications.refresh()` giữ dữ liệu cache. Trong các luồng này UI có thể không phân biệt được lỗi với danh sách rỗng/dữ liệu cũ.
- **TODO(BE): cần xác nhận từ repo backend** hợp đồng token, role, các endpoint đang dùng và Socket.IO event/auth contract.

### UI, hiệu năng và kiểm thử

- Cấu hình Vuetify đăng ký toàn bộ component và directive exports. Chưa có số liệu bundle trong khảo sát này để định lượng tác động.
- Có media query `prefers-reduced-motion` trong stylesheet toàn cục; chưa có kiểm thử accessibility chuyên biệt được phát hiện trong test suite.
- Unit test tập trung ở một số helper/store/composable và một kiểm tra style/layout; chưa thấy test chuyên biệt cho router, auth/API client hay Socket.IO. Playwright hiện tập trung vào notebook/dashboard và phụ thuộc backend/database.
- Locale thiếu key được cảnh báo trong development, nhưng không thấy test tự động đảm bảo `vi.json` và `en.json` có cùng tập key.
- Quyết định xuyên FE/BE: [quyết định kỹ thuật BE](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/decisions.md#quyết-định-kỹ-thuật-theo-chức-năng).
