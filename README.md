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

## Các route

Router yêu cầu người dùng đã đăng nhập cho các trang ứng dụng và chuyển hướng người dùng không đủ role. Các route tài khoản công khai gồm đăng nhập, đăng ký và khôi phục mật khẩu.

| Route | Mục đích | Quyền truy cập |
| --- | --- | --- |
| `/login`, `/ops/7f3a9c/entry` | Đăng nhập, gồm cả cổng admin | Công khai |
| `/register`, `/register/:role` | Chọn role hoặc đăng ký | Công khai |
| `/forgot-password`, `/reset-password` | Khôi phục tài khoản | Công khai |
| `/` và `/books/:id`, `/lessons/:id` | Duyệt sách và học bài | Người dùng đã đăng nhập |
| `/student`, `/results` | Bảng điều khiển học sinh và lịch sử lượt làm | Học sinh |
| `/student/notebook`, `/student/notebook/review` | Ôn câu hỏi đã lưu | Học sinh |
| `/student/leaderboard`, `/student/assistant` | Bảng xếp hạng và trợ lý học tập | Học sinh |
| `/student/practice`, `/student/practice/session/:id` | Phiên luyện tập | Học sinh |
| `/student/mastery`, `/student/path`, `/student/learn/:kcId` | Mức độ thành thạo, lộ trình học và nội dung/luyện tập theo kiến thức | Học sinh |
| `/student/mock-exam`, `/student/mock-exam/:id`, `/student/mock-exam/:id/result` | Cấu hình thi thử có giờ, làm bài và xem kết quả | Học sinh |
| `/classes`, `/classes/:id` | Danh sách lớp và chi tiết lớp | Người dùng đã đăng nhập; chi tiết dành cho giáo viên/admin |
| `/manual-assignments`, `/classes/:id/manual-assignments` | Bài tập thủ công trong lớp | Học sinh, giáo viên, admin |
| `/assignments`, `/assignments/:id/do` | Danh sách bài tập và làm bài | Người dùng đã đăng nhập; làm bài dành cho học sinh |
| `/submissions`, `/submissions/:assignmentId` | Xem bài nộp | Giáo viên/admin; chi tiết dành cho giáo viên |
| `/question-bank`, `/exam-bank` | Quản lý câu hỏi và đề thi | Giáo viên/admin |
| `/schedule`, `/teacher/progress`, `/activity-log` | Lịch, tiến độ và hoạt động bài tập | Giới hạn theo role |
| `/teacher/pins` | Ghim cột mốc học tập cho lớp hoặc từng học sinh | Giáo viên, admin |
| `/teacher/kc`, `/admin/kc`, `/teacher/mastery` | Quản lý KC, gắn kiến thức và xem mức độ thành thạo của lớp/học sinh | Giáo viên, admin |
| `/profile`, `/admin/accounts` | Hồ sơ và quản lý tài khoản | Người dùng đã đăng nhập; quản lý tài khoản dành cho admin |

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

## Bản build production

Đặt `VITE_API_BASE_URL` bằng origin API đã triển khai trước khi build:

```sh
npm run build
npm run preview
```

Triển khai `dist/` lên static host được cấu hình trả `index.html` cho route của ứng dụng, đồng thời cấu hình CORS của backend cho phép frontend origin đã triển khai. Access token, refresh token, phiên người dùng và ngôn ngữ được lưu trong `localStorage` của trình duyệt.
