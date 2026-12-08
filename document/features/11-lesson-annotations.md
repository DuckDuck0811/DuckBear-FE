# Ghi chú và highlight bài học

Student có thể chọn đoạn văn bản trong bài học, tạo ghi chú gắn với đoạn đã chọn, sau đó xem và quản lý ghi chú tại `/student/notes`. Vị trí đoạn chọn được lưu cùng ghi chú để liên kết lại nội dung bài.

## Giao diện và dữ liệu

- `LessonView.vue` hiển thị phần đọc có thể highlight và mở luồng ghi chú.
- `StudentNotesView.vue` là nơi xem/quản lý ghi chú.
- `services/annotations.js` gọi API; `utils/annotationAnchor.js` xử lý anchor đoạn văn.
- `/student/notes` được giới hạn cho Student ở router.

BE lưu ghi chú theo người dùng và bài học. Xem [tài liệu BE](../../../../BE/document/features/11-lesson-annotations.md). Source không xác nhận khả năng khôi phục anchor khi nội dung bài thay đổi hoặc trạng thái trên production.
