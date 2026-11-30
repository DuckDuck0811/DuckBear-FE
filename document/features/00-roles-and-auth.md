# Vai trò và xác thực

## Mục đích và đối tượng

Người dùng đăng nhập/đăng ký và được chuyển tới giao diện phù hợp với vai trò Student, Teacher hoặc Admin.

## Trạng thái FE

Có các route và view đăng nhập, đăng ký, reset mật khẩu, profile. Google Login có luồng FE; cấu hình OAuth thật ở môi trường deploy: **Chưa xác minh**.

## Luồng người dùng

1. Người dùng mở login hoặc chọn đăng ký.
2. Đăng nhập bằng email/mật khẩu hoặc Google; đăng ký có lựa chọn Student/Teacher.
3. FE lưu phiên và điều hướng Student về dashboard, Teacher về trang sách.
4. Người dùng có thể yêu cầu OTP, xác minh OTP và đặt mật khẩu mới.

## Giao diện

- Route: `/login`, `/ops/7f3a9c/entry`, `/register`, `/register/:role(student|teacher)`, `/forgot-password`, `/reset-password`, `/profile`.
- View: `LoginView.vue`, `RegisterRoleView.vue`, `ForgotPasswordView.vue`, `ResetPasswordView.vue`, `ProfileView.vue`.

## Quy tắc và trạng thái UI

- Auth store lưu `accessToken` và `user` trong localStorage; logout xóa chúng.
- Router guard dựa vào token và role đã lưu ở client để điều hướng; đây là kiểm soát UX, không thay thế quyền BE.
- `/ops/7f3a9c/entry` cũng mở `LoginView`, không tự cấp quyền Admin.

## API liên quan

Các luồng gọi auth API và phân quyền server được ghi tại [tài liệu BE: vai trò và xác thực](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/00-roles-and-auth.md). Cấu hình OAuth và xử lý OTP ở production: **Chưa xác minh**.

## Cách test tay

1. Đăng nhập từng vai trò và kiểm tra landing page.
2. Thử mở route có role không phù hợp; quan sát redirect.
3. Thử đăng ký, Google Login và reset mật khẩu theo cấu hình môi trường test.

## Việc còn treo và hạn chế đã biết

- Role trong localStorage có thể bị sửa ở client; API vẫn cần kiểm tra quyền server-side.
- Route Admin khó đoán không phải biện pháp bảo mật.
- Trạng thái kết nối Google và OTP trên production: **Chưa xác minh**.

## Nguồn FE

- [Router](../../src/router/index.js), [auth store](../../src/stores/auth.js), [LoginView](../../src/views/auth/LoginView.vue).
