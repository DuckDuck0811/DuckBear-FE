# Sổ câu sai và luyện câu tương tự

## Mục đích và đối tượng

Student xem câu đã làm sai, ôn lại, nhận giải thích và luyện thêm câu cùng dạng để củng cố kiến thức.

## Trạng thái FE

Có danh sách sổ câu sai, màn ôn, chi tiết câu hỏi và màn kết quả luyện tập. Nội dung AI và quyền trả đáp án phụ thuộc BE.

## Luồng người dùng

1. Mở Sổ câu sai và xem câu đến hạn, câu theo chương hoặc câu đã thành thạo.
2. Chọn câu để ôn; FE gửi lựa chọn và hiển thị kết quả.
3. Có thể mở chi tiết, yêu cầu giải thích hoặc bắt đầu luyện câu tương tự nếu API cho phép.
4. Kết thúc phiên để xem điểm, câu sai và XP.

## Giao diện

- Route: `/student/notebook`, `/student/notebook/review`, `/student/notebook/practice/:sessionId`.
- View/component: `NotebookView.vue`, `NotebookReviewView.vue`, `NotebookPracticeView.vue`, `NotebookDetailDialog.vue`, `NotebookExplainBox.vue`.
- Luồng luyện theo bài riêng: `/student/practice`, `/student/practice/session/:id`.

## Quy tắc và trạng thái UI

- FE hiển thị trạng thái khóa đáp án dựa trên `answerLocked` do API trả về; khi khóa, không hiện lời giải/nút giải thích hoặc luyện câu tương tự.
- Có trạng thái loading, lỗi và retry; lỗi rate limit được hiển thị bằng thông báo riêng.
- FE không tự quyết đáp án đúng; kết quả lấy từ API.

## API liên quan

Chi tiết endpoint, Leitner, model lưu phiên, AI và quyền: [tài liệu BE: Sổ câu sai](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/01-wrong-notebook.md).

## Cách test tay

1. Vào `/student/notebook`, mở chi tiết câu sai và quan sát box/lịch sử.
2. Ôn câu, chọn đáp án và kiểm tra feedback.
3. Khi câu được mở khóa, thử giải thích và luyện câu tương tự.
4. Khi API trả lỗi/rate limit, xác nhận UI hiển thị và cho retry phù hợp.

## Việc còn treo và hạn chế đã biết

- Độ chính xác câu tương tự và giải thích do AI tạo cần được người học đối chiếu.
- Hành vi sau refresh trong phiên và test E2E phụ thuộc backend/database; cấu hình cụ thể: **Chưa xác minh**.

## Nguồn FE

- [NotebookView](../../src/views/student/NotebookView.vue), [NotebookReviewView](../../src/views/student/NotebookReviewView.vue), [NotebookPracticeView](../../src/views/student/NotebookPracticeView.vue), [NotebookDetailDialog](../../src/components/notebook/NotebookDetailDialog.vue), [notebook service](../../src/services/notebook.js).
