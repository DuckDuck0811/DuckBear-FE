# Thư viện học liệu

## Mục đích và đối tượng

Người học tìm sách/bài được cấp quyền, đọc nội dung, theo dõi tiến độ và làm quiz nhanh; Teacher/Admin có UI quản lý sách theo quyền.

## Trạng thái FE

Có danh sách sách, lọc môn/lớp, tìm tên bài, xem chương/bài, reader, lưu vị trí đọc, đánh dấu hoàn thành và quiz nhanh.

## Luồng người dùng

1. Mở thư viện, lọc theo môn/lớp hoặc nhập từ khóa.
2. Mở sách, chọn bài và đọc nội dung theo section.
3. Tiếp tục từ vị trí lưu trước hoặc đánh dấu bài hoàn thành.
4. Mở quick quiz, trả lời và xem tổng kết.

## Giao diện

- Route: `/`, `/books/:id`, `/lessons/:id`.
- View/component: `BooksView.vue`, `BookDetailView.vue`, `LessonView.vue`, `BookCard.vue`, `LessonQuickQuizDialog.vue`.
- `BookDetailView.vue` hiển thị hero sách, tổng số chương, danh sách chương dạng expansion panel và tiến độ/tiếp tục học cho Student.
- Mỗi trang hiển thị tối đa 10 chương hoặc 10 bài trong một chương; thứ tự đọc từ `orderIndex`.
- Giáo viên sở hữu sách và Admin có thể thêm/sửa/xóa chương/bài. Form chương lưu `title` và `orderIndex`; form bài lưu `title`, `orderIndex`, `scheduledDate` và `content`.
- Từng bài có liên kết đọc bài, biểu tượng hoàn thành và `QuestionBankSection` để quản lý câu hỏi theo bài.
- Reader hiển thị TOC, block nội dung, tiến độ cuộn và prompt đọc tiếp.
- Lesson reader có thể trích thẻ từ vựng/khái niệm theo cấu trúc bài, cho phép Student xem trước và tạo flashcard deck.
- Khi tạo deck từ bài học, môn mặc định là `Book.subject`; học sinh có thể chọn môn khác hoặc không chọn trước khi lưu.

## Quy tắc và trạng thái UI

- Danh sách môn chuẩn cho các form lấy từ `GET /books/base-subjects`; môn thực có trong các sách người học được xem lấy từ `GET /books/subjects`. Lọc sách và tìm bài giữ nguyên hành vi hiện tại; tìm bài dựa theo tên, không phải toàn văn.
- Quick quiz chỉ xuất hiện khi API báo có quiz; trạng thái bài/đáp án lấy từ response.
- Nội dung được render theo cấu trúc heading/block; không phụ thuộc tên riêng của từng bài.

## API liên quan

Quyền truy cập sách, model progress, quiz session và giới hạn: [tài liệu BE: Thư viện](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/04-library.md).

## Cách test tay

1. Lọc sách theo môn/lớp và mở một sách.
2. Đọc bài, rời trang rồi mở lại; kiểm tra prompt đọc tiếp.
3. Mark/unmark hoàn thành và kiểm tra tiến độ.
4. Làm quiz nhanh và kiểm tra kết quả/điều hướng tới Sổ câu sai.

## Việc còn treo và hạn chế đã biết

- Full-text search và ghi chú/highlight chưa thấy trong FE. Flashcard có route/review riêng; LessonView cũng có thể tạo deck từ nội dung bài.
- Request keepalive lưu vị trí đọc khi đóng trang có thể thiếu token do đọc key localStorage khác với auth store.
- Trải nghiệm phụ thuộc quyền backend và dữ liệu học liệu; E2E UI đầy đủ: **Chưa xác minh**.

## Nguồn FE

- [BooksView](../../src/views/books/BooksView.vue), [BookDetailView](../../src/views/books/BookDetailView.vue), [LessonView](../../src/views/lessons/LessonView.vue), [LessonQuickQuizDialog](../../src/components/lessons/LessonQuickQuizDialog.vue).
