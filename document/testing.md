# Kiểm thử frontend

## Chạy test

Chạy tại thư mục frontend:

```sh
npm test
npm run test:e2e
```

| Lệnh | Runner | Phạm vi |
| --- | --- | --- |
| `npm test` | Node.js built-in test runner (`node --test`) | Unit test JavaScript trong `src/`. |
| `npm run test:e2e` | Playwright Test | Browser flow trong `e2e/`; cấu hình hiện chạy Chromium. |

Nếu máy chưa cài browser của Playwright, cài Chromium bằng `npx playwright install chromium`.

## Cấu trúc test hiện có

### Unit tests

| File | Nội dung chính |
| --- | --- |
| `src/composables/useStudentSchedule.test.js` | Tính tuần/tháng, nhóm sự kiện theo ngày, deadline và lọc lịch. |
| `src/services/questionBankState.test.js` | Lọc saved questions và drafts. |
| `src/stores/questionBank.test.js` | Quản lý drafts theo user/lesson trong Pinia. |
| `src/style.test.js` | Kiểm tra style snackbar thành công. |
| `src/utils/lessonParsing.test.js` | Parse vocabulary, tách đáp án và chọn ngôn ngữ TTS. |
| `src/views/books/QuestionBankView.test.js` | Kiểm tra giới hạn chiều rộng cột curriculum. |

Các test dùng `node:test` và `node:assert/strict`; test Pinia khởi tạo store bằng Pinia instance mới.

### Kiểm thử đầu cuối

`e2e/notebook.spec.ts` kiểm tra luồng dashboard/notebook của học sinh, lọc và phân trang, loading/error/retry, feedback ôn tập, cập nhật badge, hoàn thành phiên, đổi ngôn ngữ, mobile layout và điều hướng theo role.

`playwright.config.js` cấu hình `testDir: ./e2e`, giới hạn spec hiện tại là `notebook.spec.ts`, một worker, Chromium và screenshot khi test thất bại. Trước khi chạy, config bắt buộc `E2E_DATABASE_URL` phải trỏ đúng `127.0.0.1:5433/duckbear_test` với user `duckbear_test`; sau đó Playwright tự chạy backend guarded ở cổng `3301` và Vite ở cổng `4173`.

Spec tạo dữ liệu test bằng Prisma với `E2E_DATABASE_URL`, không đọc `BE/.env` và không tái sử dụng server có sẵn. Test tạo user/lớp/bài/câu hỏi mang nhãn test và xóa fixture trong `afterAll`. Chuẩn bị DB bằng hướng dẫn trong `BE/document/testing.md`.

**TODO(BE): cần xác nhận từ repo backend** phiên bản schema Prisma và yêu cầu chạy backend/database cho E2E có còn đồng bộ với fixture trong spec hay không.

## Viết test mới

- Logic thuần hoặc composable: đặt `*.test.js` cạnh module, dùng `node:test` và assertion của Node.
- Store: khởi tạo Pinia riêng trong mỗi test cần state cô lập.
- Giao diện/luồng tích hợp trình duyệt: thêm test vào `e2e/`; fixture cần được tạo và dọn có kiểm soát như pattern hiện tại.
- Nếu thêm một file Playwright spec mới, xem lại `testMatch` trong `playwright.config.ts`: hiện cấu hình chỉ chọn `notebook.spec.ts`.

## Phạm vi chưa có test chuyên biệt được phát hiện

Trong các file test hiện có chưa thấy test chuyên biệt cho router/navigation guard, auth store/API client, Socket.IO, phần lớn service, phần lớn stores/composables, hay đa số view/component. E2E hiện tập trung vào notebook/dashboard; đây là quan sát cấu trúc test, không phải đánh giá coverage runtime.
