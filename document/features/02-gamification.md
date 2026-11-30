# Gamification

## Mục đích và đối tượng

Student theo dõi thành tích học tập và tạo động lực qua XP, level, streak, badge và bảng xếp hạng lớp.

## Trạng thái FE

Có hiển thị gamification trong dashboard, toast XP, hộp huy hiệu và leaderboard. Cách tính/cap XP thuộc BE.

## Luồng người dùng

1. Hoàn thành hoạt động học và nhận thông báo XP.
2. Xem level, streak, XP và badge ở dashboard.
3. Mở leaderboard, chọn lớp và tùy chỉnh tên ẩn danh.

Ôn flashcard cũng có thể nhận XP; FE hiển thị giá trị `xpAwarded` trả về từ BE, không tự tính điểm.

## Giao diện

- Route: `/student`, `/student/leaderboard`.
- View/component: `StudentDashboardView.vue`, `LeaderboardView.vue`, `BadgesDialog.vue`, `XpToast.vue`.

## Quy tắc và trạng thái UI

- Leaderboard chọn lớp từ danh sách lớp của Student; hiển thị top entries và vị trí của chính mình.
- Có trạng thái lớp rỗng, lỗi tải, loading và lưu cài đặt ẩn danh.
- XP/toast phản ánh response từ các luồng học; FE không tính lại XP.

## API liên quan

Endpoint, nguồn XP, cap, level và bảng dữ liệu: [tài liệu BE: Gamification](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/02-gamification.md).
Luồng tạo/review deck và route flashcards: [tài liệu FE: Flashcards](08-flashcards.md).

## Cách test tay

1. Đăng nhập Student và hoàn thành hoạt động có XP.
2. Kiểm tra toast và dashboard.
3. Mở leaderboard, đổi lớp nếu có nhiều lớp, bật/tắt anonymous.

## Việc còn treo và hạn chế đã biết

- Không thấy test FE chuyên biệt cho leaderboard/XP trong danh sách test hiện có.
- Quyền truy cập thật, XP và membership lớp cần được BE kiểm tra; FE guard không thay thế được.

## Nguồn FE

- [LeaderboardView](../../src/views/student/LeaderboardView.vue), [gamification service](../../src/services/gamification.js), [App.vue](../../src/App.vue), [BadgesDialog](../../src/components/gamification/BadgesDialog.vue).
