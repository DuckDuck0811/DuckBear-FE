# Roadmap FE

## Mục đích và đối tượng

Phân biệt các tính năng người dùng yêu cầu nhưng chưa thấy UI/luồng tương ứng trong FE đã khảo sát.

## Trạng thái FE

Chưa thấy triển khai riêng trong UI:

| Hạng mục | Ghi chú |
| --- | --- |
| Thi thử cho Student | `/exam-bank` là màn Exam Bank cho Teacher/Admin, không phải phiên thi thử Student. |
| Flashcard study mode | Đã có route và luồng review riêng; xem [08-flashcards.md](08-flashcards.md). |
| Live Kahoot | Chưa thấy route/component realtime quiz kiểu Kahoot. |
| Ghi chú/highlight | Chưa thấy giao diện lưu ghi chú hoặc highlight cá nhân. |
| Tìm kiếm theo nội dung bài | Tìm tên bài có sẵn; chưa thấy UI tìm full-text trong phần thân bài. |
| Deploy production | Có tài liệu deploy; trạng thái pipeline/production không phải luồng chức năng FE và chưa xác minh từ UI. |

## Luồng người dùng

Chưa có luồng FE cho các hạng mục còn lại trong bảng; flashcard có luồng riêng.

## Giao diện

Chưa thấy route/view riêng ngoài các giao diện gần giống được ghi ở bảng.

## Quy tắc và trạng thái UI

Không xem giao diện gần giống là bằng chứng feature đã hoàn thiện.

## API liên quan

Tìm bài hiện có thể theo dõi ở [tài liệu BE: Thư viện](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/04-library.md); API hiện tìm theo title, không phải search toàn văn. Flashcard API được FE dùng qua các service flashcards.

## Cách test tay

Các hạng mục còn lại chưa thể test do chưa có giao diện/luồng; flashcard có thể test qua review deck và tổng kết phiên.

## Việc còn treo và hạn chế đã biết

Acceptance criteria, thứ tự ưu tiên và thời điểm triển khai: **Chưa xác minh**.

## Nguồn FE

- [router](../../src/router/index.js), [FlashcardReviewView](../../src/views/student/FlashcardReviewView.vue), [ExamBankView](../../src/views/assignments/ExamBankView.vue), [LessonView](../../src/views/lessons/LessonView.vue), [BooksView](../../src/views/books/BooksView.vue).
