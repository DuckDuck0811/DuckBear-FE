# Lộ trình frontend và chức năng chưa thấy triển khai

## Trạng thái theo source FE

| Hạng mục | Trạng thái FE | Ghi chú |
| --- | --- | --- |
| Thi thử cho Student | Đã có | Có các route setup, phòng thi và kết quả dưới `/student/mock-exam`; xem [BE roadmap](../../../../BE/document/features/99-roadmap.md). |
| Flashcard study mode | Đã có | Có route/UI review riêng; xem [08-flashcards.md](08-flashcards.md). |
| Ghi chú/highlight bài học | Đã có | LessonView hỗ trợ chọn đoạn/ghi chú và trang `/student/notes`; xem [BE feature note](../../../../docs/features/09-lesson-annotations.md). |
| Live Kahoot / quiz realtime | Chưa thấy | Chưa tìm thấy route/component hoặc luồng quiz realtime. |
| Tìm kiếm toàn văn nội dung bài | Chưa thấy | UI tìm bài hiện có tìm theo tên bài/sách; chưa thấy tìm trong thân bài. |
| Cấu hình deploy FE | Đã có trong repo | Có [Vercel config](../../vercel.json) với SPA rewrite và [tài liệu deploy](../deployment.md). |
| Production FE | Đã deploy trên Vercel | Theo xác nhận của người dùng; `vercel.json` cấu hình SPA rewrite cho Vue Router history mode. |

## Luồng hiện có

Thi thử có các màn hình setup, phòng thi, kết quả. Ghi chú/highlight được tích hợp trong LessonView và trang quản lý ghi chú. Flashcard có luồng deck và review riêng.

## Hạng mục còn lại

Chưa thấy UI cho Live Kahoot hoặc tìm kiếm toàn văn. Ưu tiên, acceptance criteria và thời gian thực hiện chưa được xác minh. Trạng thái deploy cần xác nhận ở hạ tầng.

## Nguồn FE

- [Router](../../src/router/index.js), [MockExamSetupView](../../src/views/student/MockExamSetupView.vue), [StudentNotesView](../../src/views/student/StudentNotesView.vue), [LessonView](../../src/views/lessons/LessonView.vue), [BooksView](../../src/views/books/BooksView.vue).
- [Roadmap tổng hợp](../../../../docs/features/99-roadmap.md).
