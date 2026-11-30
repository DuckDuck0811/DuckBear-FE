# Nhắc nhở và thông báo

## Mục đích và đối tượng

Student theo dõi notification và nhắc hạn; Teacher/Admin có thể gửi nhắc học sinh còn thiếu bài. Một số notification đến realtime qua Socket.IO.

## Trạng thái FE

Có notification UI, local state theo tài khoản, refresh định kỳ và listener cho các event socket hiện được dùng.

## Luồng người dùng

1. Student đăng nhập; FE tải notification và refresh mỗi 5 phút.
2. Notification từ socket được thêm tức thời vào danh sách.
3. Người dùng dismiss một notification hoặc đánh dấu tất cả đã đọc.
4. Teacher gửi reminder từ event assignment trên lịch.

## Giao diện

- Thành phần: notification UI trong `AppHeader.vue`, state ở `stores/notifications.js`.
- Socket lifecycle và event listeners nằm trong `App.vue`.
- Widget chatbot/toast XP trong App là thành phần riêng, không phải reminder.

## Quy tắc và trạng thái UI

- Notification local được lưu theo owner id trong localStorage.
- FE chỉ gọi mark-read API với notification id dạng số; notification socket tạm thời dùng id string.
- API lỗi khi refresh sẽ giữ notification cache hiện có.

## API liên quan

Các nguồn reminder, lịch gọi cron và event contract: [tài liệu BE: Nhắc nhở](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/06-reminders.md).

## Cách test tay

1. Student đăng nhập và kiểm tra danh sách notification.
2. Teacher gửi reminder từ lịch; Student đang online kiểm tra event mới.
3. Đánh dấu một notification đã đọc và thử mark all read.

## Việc còn treo và hạn chế đã biết

- Notification từ cron có thể chỉ xuất hiện sau lần refresh tiếp theo; scheduler không chạy bởi FE.
- `notifications.refresh()` giữ dữ liệu cũ nếu request lỗi; UI chưa tách rõ cache cũ khỏi dữ liệu mới.
- Push notification ngoài trình duyệt/Socket.IO: **Chưa xác minh**.

## Nguồn FE

- [App.vue](../../src/App.vue), [notifications store](../../src/stores/notifications.js), [AppHeader](../../src/components/shared/AppHeader.vue), [TeacherScheduleView](../../src/views/schedule/TeacherScheduleView.vue).
