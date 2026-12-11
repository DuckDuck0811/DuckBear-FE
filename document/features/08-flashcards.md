# Flashcards

## Mục đích và đối tượng

Student tự tạo deck và ôn từ vựng/khái niệm bằng cards có mặt trước, mặt sau và ví dụ.

## Trạng thái FE

Có route danh sách deck, chi tiết deck, review và luồng tạo deck từ lesson.

## Luồng người dùng

1. Mở Flashcards, xem tổng deck/cards/thẻ đến hạn/đã mastered.
2. Tạo deck thủ công hoặc mở lesson, xem cards parser trích xuất rồi lưu thành deck. Môn của deck từ lesson mặc định theo `Book.subject`, có thể đổi trong danh sách chọn.
3. Thêm cards nhanh hoặc dán nhiều dòng theo định dạng `front | back | example`; sửa, xóa và tìm cards trong deck.
4. Mở review toàn bộ thẻ đến hạn hoặc của một deck; lật thẻ, chọn nhớ/quên và xem tổng kết.
5. Lọc danh sách deck theo môn bằng FilterChips; chip “Tất cả” bỏ lọc.

## Giao diện

- Các route: `/student/flashcards`, `/student/flashcards/decks/:id`, `/student/flashcards/decks/:id/review`.
- Views: `FlashcardsView.vue`, `FlashcardDeckView.vue`, `FlashcardReviewView.vue`; luồng tạo từ lesson nằm trong `LessonView.vue`.
- Route khai báo `meta.roles: ['STUDENT']`; router guard kiểm soát UX theo role lưu ở client.

## API liên quan

FE gọi service `services/flashcards.js` cho stats/decks/cards/session/review; danh sách deck có thể gửi `?subject=`. Danh mục môn chuẩn được lấy từ `GET /books/base-subjects`, còn môn có trong các sách người học được xem lấy từ `GET /books/subjects`. Endpoint và kiểm tra quyền thực tế được ghi ở [tài liệu BE: Flashcards](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/08-flashcards.md).

## Dữ liệu và quy tắc UI

- FE store `flashcards` giữ stats, danh sách deck và thao tác tạo/sửa/xóa deck; thao tác cards/review đi qua service.
- Trường môn của deck là dropdown, không cho nhập tự do. Danh sách gồm môn chuẩn và môn từ sách người học được xem; các giá trị trùng sau trim/lowercase chỉ hiện một lần. “Không chọn môn” được gửi lên BE dưới dạng `null`.
- Chips lọc chỉ liệt kê môn đang có trong deck của học sinh; lựa chọn môn được so khớp không phân biệt hoa thường/khoảng trắng.
- Lesson reader trích cards theo cấu trúc section; chỉ hiện nút tạo khi đủ ít nhất 3 items nhận diện được. User xem trước, sửa/xóa draft rồi gửi BE.
- Bulk paste nhận một dòng `front | back | example`; example là tùy chọn. FE loại dòng thiếu front/back và khử trùng front không phân biệt hoa thường.
- Review dùng kết quả BE để cập nhật tiến độ, XP và badge; FE không tự tính lịch Leitner hoặc XP.

## Có dùng AI không

- Không. Parser FE dựa trên cấu trúc nội dung và từ khóa cấu hình; không gọi model.
- Cache/rate limit phía FE: không có.

## Cách test tay

1. Vào `/student/flashcards`, tạo deck; kiểm tra dropdown môn, lựa chọn không chọn môn và chips lọc theo môn.
2. Thêm card nhanh và bulk paste; thử dòng sai định dạng, trùng front, sửa và xóa card.
3. Mở lesson có vocabulary section, xác nhận môn mặc định lấy từ sách, đổi môn rồi tạo deck; thử lesson không đủ 3 mục.
4. Review một deck và toàn bộ cards đến hạn; kiểm tra progress, nhớ/quên, XP và trạng thái mastered.

## Việc còn treo và hạn chế đã biết

- Không thấy E2E Playwright riêng cho flashcards; có unit tests cho parser và `config/subjects.config.js`.
- UI/route guard không thay thế quyền BE; cấu hình production và kết nối API thật: **Chưa xác minh**.
- Parser không trích được nội dung ngoài format/section hỗ trợ; vẫn có thể tạo cards thủ công.
- `loadStats()` trong store bỏ qua lỗi API; khi lỗi, số liệu có thể không được cập nhật và không có thông báo riêng cho người dùng.

## Nguồn FE

- [Router](../../src/router/index.js), [FlashcardsView](../../src/views/student/FlashcardsView.vue), [LessonView](../../src/views/lessons/LessonView.vue), [subjects config](../../src/config/subjects.config.js), [subjects config tests](../../src/config/subjects.config.test.js), [FlashcardDeckView](../../src/views/student/FlashcardDeckView.vue), [FlashcardReviewView](../../src/views/student/FlashcardReviewView.vue), [flashcard service](../../src/services/flashcards.js), [flashcard store](../../src/stores/flashcards.js), [parser](../../src/utils/flashcardParsing.js), [parser tests](../../src/utils/flashcardParsing.test.js).
