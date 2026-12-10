# Chatbot học tập

## Mục đích và đối tượng

Student và Teacher mở widget trợ lý để hỏi bài, nhận hướng dẫn từng bước và xem nguồn tham khảo khi có.

## Trạng thái FE

Có widget nổi trong App cho Student/Teacher; không có trang chatbot riêng.

## Luồng người dùng

1. Mở nút chatbot hoặc sự kiện mở widget.
2. Chọn gợi ý hoặc nhập câu hỏi.
3. Xem câu trả lời, nguồn học liệu và nhãn câu hỏi assignment nếu backend tìm được.
4. Khi request lỗi, nội dung câu hỏi được giữ lại để thử gửi lại.

## Giao diện

- Component: `LearningChatbot.vue`, được mount trong `App.vue`.
- Widget chỉ hiện với Student/Teacher và ẩn khi route name là `assignment-take`.
- UI cảnh báo AI có thể sai, có loading/error state và giới hạn nhập 1.500 ký tự.
- Widget có thể mở từ sidebar bằng sự kiện `open-learning-chatbot`; hội thoại được xóa khi đổi tài khoản.

## Quy tắc và trạng thái UI

- Lịch sử gửi lên gồm tối đa 8 message gần nhất; lịch sử UI không được lưu qua reload.
- FE làm sạch một số markdown/ký hiệu trong câu trả lời trước khi render dạng text.
- Student khi đang làm assignment bị UI/BE hạn chế chatbot.

## API liên quan

FE gửi `POST /chatbot/ask` với `message` và tối đa 8 message history gần nhất; hiển thị `answer`, `matchedQuestion` (nếu có) và `sources`.

Context retrieval, lưu ActivityLog, giới hạn DTO và role: [tài liệu BE: Chatbot](../../../../BE/document/features/07-chatbot.md).

## Cách test tay

1. Đăng nhập Student/Teacher và gửi câu hỏi về bài học.
2. Kiểm tra nội dung câu trả lời và nguồn.
3. Kiểm tra UI khi đang làm assignment, khi API lỗi và khi nhập quá giới hạn.

## Việc còn treo và hạn chế đã biết

- Không thấy test FE riêng cho widget.
- Câu trả lời phụ thuộc nội dung và retrieval từ BE; FE không kiểm chứng độ chính xác kiến thức.
- Message người dùng không được giữ trong widget sau reload.

## Nguồn FE

- [App.vue](../../src/App.vue), [LearningChatbot](../../src/components/student/LearningChatbot.vue), [API client](../../src/services/api.js).
