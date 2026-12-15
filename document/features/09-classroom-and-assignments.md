# Lớp học, ngân hàng câu hỏi và bài tập

## Phạm vi

FE hiện có luồng quản lý lớp, duyệt yêu cầu tham gia, giao bài trắc nghiệm và bài thủ công, làm bài, nộp bài, chấm bài và xem tiến độ. Giáo viên/Admin quản lý ngân hàng câu hỏi, đề và nội dung sách; Student xem lớp, bài được giao và kết quả.

## Luồng chính theo vai trò

- **Teacher/Admin:** xem/tạo lớp; mở sơ đồ chỗ ngồi và danh sách học sinh; xử lý yêu cầu tham gia; quản lý sách, chương, bài học và câu hỏi; nhập câu hỏi từ Word; chia sẻ/sao chép câu hỏi công khai; tạo đề và giao bài; xem hoạt động, bài nộp và tiến độ lớp.
- **Student:** xem lớp và yêu cầu tham gia; mở bài tập được giao, làm và nộp; xem lịch sử/kết quả; nộp bài tự luận hoặc tệp đính kèm; xem nhận xét/chấm điểm.
- **Admin:** có màn hình quản trị tài khoản, môn học và chương trình học; các quyền thao tác thực tế còn phụ thuộc API BE.
- **Gắn Knowledge Component:** question bank cho phép gắn một hoặc nhiều KC vào câu hỏi; màn hình mastery của giáo viên cũng hỗ trợ gắn KC vào lesson hoặc question. Chi tiết ở [quản lý kiến thức và lộ trình thích ứng](./12-adaptive-learning-path.md).
- **Sinh câu hỏi AI:** giáo viên chọn số lượng, loại, độ khó và có thể nhập hướng dẫn; FE đọc SSE từ endpoint theo lesson, hiển thị tiến độ và thêm câu nhận được vào draft để xem/sửa trước khi lưu. Draft được giữ trong Pinia theo user + lesson, không ghi xuống localStorage và mất khi tải lại trang.

## Route và màn hình

| Route | Màn hình |
| --- | --- |
| `/classes`, `/classes/:id` | Danh sách lớp, sơ đồ chỗ ngồi và quản lý lớp |
| `/manual-assignments`, `/classes/:id/manual-assignments` | Bài tập thủ công theo người dùng/lớp |
| `/question-bank` | Cây ngân hàng câu hỏi và tổng quan câu hỏi |
| `/exam-bank` | Quản lý đề/assignment template |
| `/assignments` | Danh sách bài tập theo vai trò |
| `/assignments/:id/do` | Làm bài trắc nghiệm |
| `/submissions`, `/submissions/:assignmentId` | Danh sách và chi tiết bài nộp |
| `/results` | Lịch sử kết quả của Student |
| `/activity-log` | Hoạt động làm bài |
| `/teacher/progress` | Tiến độ lớp và học sinh |
| `/admin/subjects`, `/admin/curriculum`, `/admin/accounts` | Quản trị môn, chương trình và tài khoản |

## Hành vi đáng chú ý

- Router guard dùng token/role trong localStorage để điều hướng; đây là kiểm soát trải nghiệm phía client, không thay cho xác thực và phân quyền BE.
- Nhập câu hỏi Word được phân tích trong trình duyệt. Xuất tiến độ giáo viên được tạo từ FE.
- Sinh câu hỏi dùng endpoint streaming riêng và gắn access token trực tiếp; backend giới hạn nguồn theo nội dung lesson và lọc các câu không có trích đoạn hỗ trợ. Xem [BE feature](../../../../BE/document/features/09-classroom-and-assignments.md#phạm-vi-sinh-câu-hỏi-ai) để biết giới hạn xác minh nguồn.
- Có chế độ hiển thị câu hỏi, xáo trộn câu hỏi/lựa chọn và ghi nhận sự kiện màn hình trong luồng làm bài; hành vi cụ thể phụ thuộc cấu hình assignment và API.
- FE hỗ trợ cả bài tập trắc nghiệm và bài thủ công có nội dung/tệp đính kèm.

## Nguồn trong repo

- [Router](../../src/router/index.js)
- [Views](../../src/views/classes/ClassesView.vue), [assignments](../../src/views/assignments/AssignmentsView.vue), [question bank](../../src/views/books/QuestionBankView.vue), [teacher progress](../../src/views/teacher/TeacherProgressView.vue)
- [Assignment session composable](../../src/composables/useAssignmentSession.js), [Word importer](../../src/services/wordQuestionImport.js), [progress export](../../src/services/teacherProgressExport.js)
- BE counterpart: [09-classroom-and-assignments.md](../../../../BE/document/features/09-classroom-and-assignments.md)

## Giới hạn xác minh

Tài liệu mô tả route và mã nguồn FE hiện có, không xác nhận dữ liệu production, cấu hình deploy hay toàn bộ luồng đã được nghiệm thu E2E.
