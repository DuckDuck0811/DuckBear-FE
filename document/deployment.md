# Build và triển khai

## Yêu cầu môi trường

Vite 8 yêu cầu Node.js `^20.19.0` hoặc `>=22.12.0`; dùng npm như các script trong `package.json`.

## Biến môi trường `VITE_*`

Giá trị được nhúng vào client khi chạy Vite/build; không đưa secret vào biến `VITE_*`.

| Tên | Mục đích | Bắt buộc? |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL của API dùng bởi `services/api.js` và origin Socket.IO. Code có fallback local; cần đặt URL production trước khi build để gọi đúng backend. | Không bắt buộc với code hiện tại; cần cấu hình cho production. |
| `VITE_GOOGLE_CLIENT_ID` | Client ID dùng để khởi tạo Google Identity Services trên trang đăng nhập. Nếu để trống, client bỏ qua việc tải/khởi tạo nút Google. | Không; chỉ cần khi bật đăng nhập Google. |
| `VITE_API_URL` | Base URL riêng được `views/lessons/LessonView.vue` dùng khi gửi tiến độ đọc bằng `fetch` với keepalive. Code có fallback local. | Không bắt buộc với code hiện tại; phải đặt cùng API production nếu cần chức năng này. |

`VITE_API_URL` không có trong `.env.example`; hiện có hai biến API base URL khác nhau trong source. Kiểm tra cả hai trước khi phát hành.

## Build và preview

Từ root frontend:

```sh
npm ci
npm run build
npm run preview
```

Build production được tạo trong `dist/`. `npm run preview` phục vụ build cục bộ để kiểm tra trước khi triển khai.

## Static hosting và backend

- Host nội dung `dist/` như static assets.
- Cấu hình SPA fallback/rewrite để URL route của Vue Router trả về `index.html`; `createWebHistory()` không dùng hash nên deep link cần fallback.
- Backend phải cho phép origin frontend qua CORS. Client gửi header `Authorization` và `Content-Type`; Socket.IO cũng kết nối tới origin API. **TODO(BE): cần xác nhận từ repo backend** allowlist origin, headers/methods và chính sách CORS/WebSocket của môi trường production.
- Cấu hình Google OAuth client ID với đúng frontend origin nếu triển khai đăng nhập Google. **TODO(BE): cần xác nhận từ repo backend** cấu hình OAuth và client ID phải khớp giữa frontend/backend.

## Checklist trước production

- [ ] Dùng phiên bản Node.js được Vite 8 hỗ trợ và cài dependency bằng `npm ci`.
- [ ] Đặt `VITE_API_BASE_URL` và `VITE_API_URL` đúng với API production trước khi build.
- [ ] Chỉ cấu hình `VITE_GOOGLE_CLIENT_ID` nếu cần Google sign-in; không đưa secret vào client bundle.
- [ ] Chạy `npm test` và `npm run test:e2e` trong môi trường có đủ dịch vụ cần thiết.
- [ ] Chạy `npm run build`, kiểm tra `dist/` và thử deep link trên static host.
- [ ] Xác nhận backend cho phép đúng frontend origin qua CORS và Socket.IO.
- [ ] Xác nhận backend enforce authentication/authorization; không dựa vào route guard frontend.
- [ ] Kiểm tra login, đăng xuất, token hết hạn, đổi locale và các luồng dữ liệu chính trên môi trường deploy.
- [ ] Không commit `.env` hoặc đưa credential/secret vào `VITE_*`.
