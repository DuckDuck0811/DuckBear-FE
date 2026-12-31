# DuckBear Frontend

Ứng dụng web Vue 3 cho DuckBear Classroom. Frontend dùng NestJS API trong [thư mục backend của workspace](../../BE); hai ứng dụng được phát triển và triển khai riêng.

## Yêu cầu

- Node.js tương thích Vite 8 (`^20.19.0` hoặc `>=22.12.0`)
- npm
- DuckBear backend đang chạy để dùng các chức năng có dữ liệu

## Chạy ở môi trường local

Từ thư mục gốc workspace, khởi chạy backend theo [README backend](../../BE/README.md). Sau đó mở terminal thứ hai tại `FE/FE`:

```sh
npm ci
npm run dev
```

Vite sẽ in ra URL local khi khởi chạy. Mặc định ứng dụng dùng `http://localhost:3000` làm API. Để thay đổi, tạo `.env.local` trong `FE/FE`:

```dotenv
VITE_API_BASE_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
VITE_ENABLE_FEEDING_GAME=false
```

| Biến | Bắt buộc | Mục đích |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Không | Base URL của backend và origin Socket.IO; mặc định `http://localhost:3000` |
| `VITE_GOOGLE_CLIENT_ID` | Với Google login | OAuth client ID dùng chung với backend |
| `VITE_ENABLE_FEEDING_GAME` | Không | Bật/tắt tính năng feeding game; mặc định tắt |

Với đăng nhập Google, dùng OAuth client ID giống giá trị `GOOGLE_CLIENT_ID` trong backend. Khởi động lại Vite sau khi thay đổi biến môi trường. Backend phải cho phép frontend origin qua `CORS_ORIGINS`.

Đừng commit `.env.local` hoặc OAuth/client secret thật. File `.env.example` là mẫu cấu hình an toàn.

## Các lệnh

Chạy tại `FE/FE`:

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Khởi chạy Vite development server |
| `npm run build` | Tạo production build trong `dist/` |
| `npm run preview` | Xem trước production build ở local |
| `npm test` | Chạy unit test Node.js bằng `node --test` |
| `npm run test:e2e` | Chạy E2E với Playwright |

## Kiểm thử E2E

Playwright sẽ tự khởi backend test và frontend tại các cổng cố định:

- Backend test: `http://127.0.0.1:3301`
- Frontend test: `http://127.0.0.1:4173`
- PostgreSQL test: `127.0.0.1:5433`

Chạy từ thư mục `BE`, tạo và migrate database test:

```powershell
Copy-Item .env.test.example .env.test
# Đặt POSTGRES_TEST_PASSWORD và dùng cùng password trong E2E_DATABASE_URL.
docker compose --env-file .env.test -f docker-compose.test.yml up -d
npm run db:test:migrate
```

Sau đó chạy Playwright từ `FE/FE`:

```powershell
npm run test:e2e
```

Playwright đọc `BE/.env.test`, kiểm tra `E2E_DATABASE_URL` phải trỏ tới database/user `duckbear_test` trên `127.0.0.1:5433` và tự khởi server bằng `npm run start:e2e`. Không chấp nhận database ứng dụng hoặc database production.

## Tài liệu

Xem [mục lục tài liệu frontend](./document/README.md) về kiến trúc, routing và quyền truy cập, state và dữ liệu, i18n và UI, kiểm thử, triển khai và quyết định kỹ thuật.

## Tóm tắt đầy đủ chức năng frontend

| Nhóm màn hình | Chức năng chính | Vai trò |
| --- | --- | --- |
| Auth | Login thường/admin, đăng ký theo role, Google login, quên/đặt lại mật khẩu, profile | Tất cả; route role-specific |
| Thư viện | Danh sách môn/sách/chương/bài, tìm bài, xem chi tiết, hoàn thành, lưu vị trí đọc, quiz nhanh | Tất cả khi được backend cấp quyền |
| Chi tiết sách | Chương/bài phân trang 10 mục, tiếp tục học, CRUD chương/bài, ngày lịch và quản lý câu hỏi theo bài | Học sinh; Giáo viên/Admin quản trị |
| Ghi chú | Highlight/annotation trong LessonView và quản lý ghi chú trong `/student/notes` | Học sinh |
| Dashboard học sinh | Tiến độ, XP/streak/huy hiệu, bài tập và điều hướng nhóm học tập | Học sinh |
| Lớp | Danh sách lớp, tham gia bằng mã, chi tiết lớp, thành viên/sơ đồ chỗ ngồi và request | Học sinh, Giáo viên, Admin |
| Bài tập | Danh sách, tạo/chọn đề, làm bài, kiểm tra đáp án, nộp bài và lịch sử kết quả | Học sinh, Giáo viên, Admin |
| Bài tự luận | Tạo/lịch/bài nộp, upload/tệp, xem chi tiết và chấm | Học sinh, Giáo viên, Admin |
| Ngân hàng | Question bank, public/copy/import, exam bank và tạo đề | Giáo viên, Admin |
| Thi thử | Setup, countdown, lưu đáp án, sự kiện màn hình, submit và trang kết quả | Học sinh |
| Practice | Chọn nguồn luyện, tạo session, trả lời câu, finish và xem kết quả | Học sinh |
| Notebook | Lọc câu sai, ôn, tạo session, practice, stats và đổi ngôn ngữ | Học sinh |
| Flashcard | List deck, tạo deck, tạo từ lesson, quản lý card và review Leitner | Học sinh |
| AI | Assistant dashboard/coach, refresh gợi ý và chatbot nội dung học tập | Học sinh, Giáo viên |
| Gamification | XP, streak, huy hiệu, leaderboard và tùy chọn ẩn danh | Học sinh |
| KC/mastery | Dashboard mastery, lộ trình, trang học theo KC, quản lý KC/prerequisite và ghim pin | Học sinh, Giáo viên, Admin |
| Lịch | Lịch học/lịch dạy, deadline và chi tiết bài tập/bài tự luận | Học sinh, Giáo viên |
| Báo cáo | Tiến độ lớp, từng học sinh và activity log | Giáo viên, Admin |
| Quản trị | Tài khoản, môn học/chương trình, curriculum và KC | Admin |
| Thông báo realtime | Nhận sự kiện Socket.IO và hiển thị thông báo/phản hồi UI | Theo role đã đăng nhập |

## Các route

Router yêu cầu người dùng đã đăng nhập cho các trang ứng dụng và chuyển hướng người dùng không đủ role. Các route tài khoản công khai gồm đăng nhập, đăng ký và khôi phục mật khẩu.

| Route | Mục đích | Quyền truy cập |
| --- | --- | --- |
| `/login`, `/ops/7f3a9c/entry` | Đăng nhập thường và cổng admin riêng | Công khai |
| `/register`, `/register/:role` | Chọn role và đăng ký tài khoản | Công khai |
| `/forgot-password`, `/reset-password` | Yêu cầu OTP và đặt lại mật khẩu | Công khai |
| `/profile` | Xem và cập nhật hồ sơ | Người dùng đã đăng nhập |
| `/` và `/books/:id` | Thư viện môn học/sách, catalog và tiến độ đọc | Người dùng đã đăng nhập |
| `/lessons/:id` | Nội dung bài học, quiz, ghi chú/annotation và đọc vị trí | Người dùng đã đăng nhập |
| `/student` và `/results` | Dashboard học sinh, XP/streak, bài đã làm và lịch sử kết quả | Học sinh |
| `/student/notebook`, `/student/notebook/review`, `/student/notebook/practice/:sessionId` | Sổ câu sai, ôn tập, phiên luyện và thống kê | Học sinh |
| `/student/flashcards`, `/student/flashcards/decks/:id`, `/student/flashcards/decks/:id/review` | Danh sách deck, quản lý card và phiên ôn Leitner | Học sinh |
| `/student/leaderboard` | Bảng xếp hạng và thống kê gamification | Học sinh |
| `/student/assistant` | AI coach: tổng quan, gợi ý học tập và làm mới đề xuất | Học sinh |
| `/student/practice`, `/student/practice/session/:id` | Gợi ý luyện tập và phiên trả lời theo bài học/KC | Học sinh |
| `/student/mastery`, `/student/path`, `/student/learn/:kcId` | Mastery, lộ trình thích ứng, nội dung và bài luyện theo KC | Học sinh |
| `/student/mock-exam`, `/student/mock-exam/:id`, `/student/mock-exam/:id/result` | Thi thử có giờ, màn làm bài, lưu đáp án và xem phân tích kết quả | Học sinh |
| `/student/notes` | Quản lý ghi chú/annotation học sinh | Học sinh |
| `/classes`, `/classes/:id` | Danh sách, tạo/tham gia lớp và chi tiết lớp | Người dùng đã đăng nhập; thao tác theo role |
| `/manual-assignments`, `/classes/:id/manual-assignments` | Bài tập thủ công cá nhân/lớp, nộp và chấm bài | Học sinh, Giáo viên |
| `/assignments`, `/assignments/:id/do` | Danh sách bài tập và màn làm bài | Người dùng đã đăng nhập; làm bài dành cho học sinh |
| `/submissions`, `/submissions/:assignmentId` | Danh sách bài nộp và chi tiết bài nộp | Giáo viên/Admin |
| `/question-bank`, `/exam-bank` | Ngân hàng câu hỏi, tạo/import câu hỏi và đề thi | Giáo viên/Admin |
| `/schedule` | Lịch học/lịch dạy theo vai trò | Học sinh, Giáo viên |
| `/activity-log` | Nhật ký hoạt động lớp và bài tập | Giới hạn theo role |
| `/teacher/progress` | Tổng quan tiến độ lớp và từng học sinh | Giáo viên |
| `/teacher/pins` | Ghim cột mốc KC cho lớp/học sinh | Giáo viên |
| `/teacher/kc`, `/admin/kc` | Quản lý KC, quan hệ phụ thuộc và gắn KC vào nội dung/câu hỏi | Giáo viên/Admin |
| `/teacher/mastery` | Mastery của lớp/học sinh theo Knowledge Component | Giáo viên |
| `/admin/subjects`, `/admin/curriculum` | Quản lý môn học, sách, chương, bài học và câu hỏi | Admin |
| `/admin/accounts` | Quản lý tài khoản, role và trạng thái kích hoạt | Admin |

## Cấu trúc dự án

```text
src/
├── components/   # Thành phần giao diện dùng chung và theo tính năng, nhóm theo domain
├── composables/  # Logic Composition API của Vue có thể tái sử dụng
├── config/       # Cấu hình tính năng
├── i18n/         # Nội dung tiếng Việt và tiếng Anh
├── layouts/      # Bố cục các trang
├── plugins/      # Cấu hình plugin của ứng dụng
├── router/       # Route và navigation guard
├── schemas/      # Kiểm tra và chuẩn hóa response
├── services/     # API client và service theo domain
├── stores/       # State của Pinia
├── utils/        # Tiện ích dùng chung
├── views/        # Trang theo route, nhóm theo domain
├── App.vue
└── main.js       # Khởi tạo Vue, router, Pinia, Vuetify và i18n
```

## Chức năng mới và hạng mục chưa triển khai

| Hạng mục | Trạng thái FE | Ghi chú |
| --- | --- | --- |
| Dashboard mastery và lộ trình | Đã có | `/student/mastery`, `/student/path`, `/student/learn/:kcId`. |
| Quản lý/gắn KC | Đã có | `/teacher/kc`, `/admin/kc`, `/teacher/mastery`. |
| Ghim cột mốc | Đã có | Tạo/xóa pin cho lớp/học sinh tại `/teacher/pins`; sửa pin chưa có UI. |
| Thi thử Student | Đã có | Setup, phòng thi và trang kết quả. |
| Flashcard | Đã có | Danh sách deck, tạo deck, ôn card và review. |
| Ghi chú bài học | Đã có | Highlight/ghi chú trong LessonView và trang `/student/notes`. |
| Live Kahoot/quiz realtime | Chưa thấy | Chưa thấy route hoặc component phiên quiz trực tiếp. |
| Tìm kiếm toàn văn bài học | Chưa thấy | Tìm kiếm UI hiện dựa trên tiêu đề/bộ lọc, chưa thấy tìm trong thân bài. |
| Push notification ngoài trình duyệt | Chưa xác minh | Socket.IO và notification DB đã có; chưa thấy PWA push/service worker. |
| Chuyển đổi dark/light theme | Chưa thấy luồng | Vuetify có dark theme nhưng chưa thấy action đổi theme trong UI. |

Chi tiết: [roadmap frontend](./document/features/99-roadmap.md).

## Bản build production

Đặt `VITE_API_BASE_URL` bằng origin API đã triển khai trước khi build:

```sh
npm run build
npm run preview
```

Triển khai `dist/` lên static host được cấu hình trả `index.html` cho route của ứng dụng, đồng thời cấu hình CORS của backend cho phép frontend origin đã triển khai. Access token, refresh token, phiên người dùng và ngôn ngữ được lưu trong `localStorage` của trình duyệt.
