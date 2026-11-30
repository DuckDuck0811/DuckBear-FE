# AI Coach

## Mục đích và đối tượng

Student xem các việc học cần ưu tiên, nhận gợi ý bước tiếp theo và lời khích lệ dựa trên tiến độ.

## Trạng thái FE

Có trang tổng quan và thẻ nhận xét AI; nội dung dự phòng theo template do BE cung cấp.

## Luồng người dùng

1. Mở trang Trợ lý học tập.
2. Xem bài/câu đến hạn, điểm yếu và gợi ý tiếp theo.
3. Yêu cầu làm mới nhận xét khi nút được bật; FE hiển thị số lượt còn lại và lỗi cooldown.
4. Chọn gợi ý để đi tới hoạt động liên quan.

## Giao diện

- Route: `/student/assistant`.
- View: `AssistantView.vue`; dùng assistant store và service.

## Quy tắc và trạng thái UI

- UI gắn nhãn nội dung do AI tạo khi `source === 'ai'`.
- Có skeleton, lỗi và nút retry; nút refresh bị disable khi API báo chưa thể refresh.
- Các liên kết suggested-next lấy từ response, không tự dựng theo dữ liệu giả định.

## API liên quan

Cache ngày, model, quota refresh và fallback: [tài liệu BE: AI Coach](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/03-ai-coach.md).

## Cách test tay

1. Đăng nhập Student có dữ liệu học và mở `/student/assistant`.
2. Kiểm tra tác vụ, điểm yếu, gợi ý và route đích.
3. Dùng nút refresh, kiểm tra trạng thái disable/cooldown.
4. Kiểm tra UI khi API báo lỗi hoặc trả template.

## Việc còn treo và hạn chế đã biết

- Nhận xét có thể cũ trong ngày; FE chỉ hiển thị theo response từ BE.
- Không thấy test FE riêng cho view/store AI Coach.
- Kết nối AI trên môi trường deploy: **Chưa xác minh**.

## Nguồn FE

- [AssistantView](../../src/views/student/AssistantView.vue), [assistant service](../../src/services/assistant.js), [assistant store](../../src/stores/assistant.js).
