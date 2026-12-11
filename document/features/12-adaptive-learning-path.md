# Quản lý kiến thức và lộ trình học thích ứng

## Mục đích và đối tượng

Quản lý danh mục Knowledge Component (KC), gắn kiến thức với giáo trình/câu hỏi và theo dõi mức độ thành thạo. Học sinh xem nội dung cần học/ôn; giáo viên chủ nhiệm ghim cột mốc cho cả lớp hoặc từng học sinh.

## Trạng thái FE

Đã có màn hình quản lý KC, dashboard mastery của học sinh/lớp, lộ trình cá nhân, trang học theo KC và trang ghim cột mốc. Route guard giới hạn màn hình theo role khai báo; quyền dữ liệu cần được backend kiểm tra. Đây là trạng thái trong source, không phải xác nhận nghiệm thu E2E hoặc production.

## Luồng người dùng

- Giáo viên/Admin tạo và quản lý KC theo mã, tên, môn, khối, mô tả và trạng thái hoạt động. Màn hình mastery cho phép gắn một hoặc nhiều KC vào lesson/question; question bank cũng có thao tác gắn KC cho câu hỏi.
- Học sinh xem dashboard mastery theo KC, gồm số lượt, độ chính xác, độ tin cậy và các kiến thức cần ôn.
- Giáo viên chọn lớp để xem tổng hợp mastery theo KC, mở chi tiết từng học sinh và gắn KC vào lesson/question.
- Widget “Bước tiếp theo” trên dashboard tải tối đa ba gợi ý; trang lộ trình cho phép xem thêm toàn bộ bước, bỏ qua gợi ý và mở trang học.
- Trang `/student/learn/:kcId` hiển thị mô tả KC và bài học mà học sinh được phép đọc. Nếu API KC chưa trả bài học, FE thử tìm sách cùng khối/môn có tên chương hoặc tên bài khớp chính xác tên KC sau chuẩn hóa; sau đó chỉ tải nội dung bài qua API mà học sinh có quyền đọc. Nếu không tìm được, trang chỉ còn mô tả KC.
- Khi chuyển sang phần luyện tập, FE ghi nhận đã học và tạo phiên luyện 5 câu theo KC với `forceGenerate`; học sinh xem phản hồi từng câu, hoàn tất phiên và tải lại tiến độ.
- Trang ghim cho phép giáo viên chọn lớp, ghim kiến thức cho cả lớp hoặc cá nhân, thêm lời nhắn/hạn và gỡ pin.
- Dashboard mastery có thể mở trang học từ kiến thức cần ôn.

## Giao diện

| Route | View | Vai trò |
| --- | --- | --- |
| `/teacher/kc`, `/admin/kc` | `AdminKcView.vue`; `/admin/kc` chuyển hướng đến `/teacher/kc` | `TEACHER`, `ADMIN` |
| `/teacher/mastery` | `TeacherMasteryView.vue` | `TEACHER`, `ADMIN` |
| `/teacher/pins` | `TeacherPinsView.vue` | `TEACHER`, `ADMIN` |
| `/student/mastery` | `StudentMasteryView.vue` | `STUDENT` |
| `/student/path` | `StudentPathView.vue` | `STUDENT` |
| `/student/learn/:kcId` | `StudentLearnKcView.vue` | `STUDENT` |

## Quy tắc và trạng thái UI

- Lộ trình hiển thị ba bước đầu tiên, có thể mở rộng danh sách; pin của giáo viên được đánh dấu và không có nút dismiss.
- Trang học hiển thị trạng thái mới học, đang học, cần ôn hoặc đã ghi nhớ tốt; khi có dữ liệu mastery, hiển thị phần trăm và số câu đúng/tổng lượt cùng lịch ôn.
- Bài học fallback được tìm theo tên KC/môn/khối ở FE; nội dung chỉ lấy từ endpoint bài học có kiểm tra quyền truy cập. Không khớp tên thì chỉ hiện mô tả KC.
- Trang ghim hiện tạo và xóa pin; backend có API cập nhật pin nhưng frontend service/UI chưa cung cấp thao tác sửa pin.

## API liên quan

FE dùng `services/kc.service.js` cho danh mục, mastery, liên kết KC, lộ trình và pin; `services/practice.js` tạo phiên tại `/practice/sessions/kc`. Xem endpoint/quyền chi tiết trong [tài liệu BE](../../../../BE/document/features/12-adaptive-learning-path.md) và [ma trận quyền](../../../../BE/document/roles-and-permissions.md).

## Cách test tay

1. Với giáo viên/Admin, tạo hoặc cập nhật KC; thử gắn KC với lesson/question rồi kiểm tra dữ liệu trong dashboard.
2. Với học sinh, mở `/student/mastery` và `/student/path`; kiểm tra số liệu, gợi ý, trạng thái rỗng/tắt và thao tác dismiss.
3. Mở `/student/learn/:kcId` với KC có bài liên kết và KC cần fallback theo tên; chuyển sang luyện tập, trả lời và hoàn tất phiên.
4. Với giáo viên chủ nhiệm, mở `/teacher/pins`, tạo pin cho lớp và thành viên, đặt hạn/lời nhắn rồi gỡ pin; thử truy cập lớp không quản lý.

## Việc còn treo và hạn chế đã biết

- Ghi nhận thao tác `CLICK`/`COMPLETE` là best-effort; FE bỏ qua lỗi ghi log.
- Chưa có thao tác sửa pin trong giao diện dù BE có endpoint `PATCH`.
- Fallback lesson theo tên chỉ dùng tên KC, môn, khối và nội dung giáo trình có thể truy cập; đây không phải liên kết KC chính thức và có thể không tìm thấy bài phù hợp.
- Tạo câu hỏi AI phụ thuộc nội dung lesson và dịch vụ luyện tập; xem các giới hạn sinh câu ở tài liệu BE.

## Nguồn FE

- [AdminKcView](../../src/views/admin/AdminKcView.vue)
- [TeacherMasteryView](../../src/views/teacher/TeacherMasteryView.vue)
- [StudentMasteryView](../../src/views/student/StudentMasteryView.vue)
- [StudentPathView](../../src/views/student/StudentPathView.vue)
- [StudentLearnKcView](../../src/views/student/StudentLearnKcView.vue)
- [TeacherPinsView](../../src/views/teacher/TeacherPinsView.vue)
- [kc.service.js](../../src/services/kc.service.js)
- [practice.js](../../src/services/practice.js)
