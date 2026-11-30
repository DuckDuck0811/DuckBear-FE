# Lịch học

## Mục đích và đối tượng

Student theo dõi hạn bài, lịch học và câu cần ôn; Teacher xem lịch lớp, curriculum và thao tác với assignment từ lịch.

## Trạng thái FE

Có giao diện lịch Student và Teacher. Lịch Student lấy event từ endpoint calendar; lịch Teacher tổng hợp từ nhiều API domain.

## Luồng người dùng

1. Mở `/schedule` để xem tháng hiện tại.
2. Đổi tháng, chọn lớp hoặc loại event.
3. Mở event để tới assignment, lesson hoặc notebook review.
4. Teacher có thể xem event, tạo nhanh assignment, đổi hạn hoặc nhắc học sinh còn thiếu.

## Giao diện

- Route: `/schedule`.
- View: `ScheduleView.vue` chọn `StudentScheduleView.vue` hoặc `TeacherScheduleView.vue`.
- Components Student gồm toolbar, filter lớp/loại, calendar, day list và upcoming list.

## Quy tắc và trạng thái UI

- Giao diện Student có filter `ASSIGNMENT`, `NOTEBOOK_REVIEW`, `LESSON_SCHEDULE`.
- Giao diện Teacher tổng hợp dữ liệu assignment, manual assignment, lớp và curriculum.
- Router meta cho `STUDENT`/`TEACHER`, trong khi nhánh Teacher view cũng nhận diện `ADMIN`; quyền Admin trên route này chưa rõ chủ ý.

## API liên quan

Endpoint Student calendar và các API nguồn của Teacher calendar: [tài liệu BE: Lịch học](https://github.com/DuckDuck0811/DuckBear---BE/blob/main/document/features/05-schedule.md).

## Cách test tay

1. Student mở lịch có dữ liệu, đổi tháng/filter và mở từng event.
2. Teacher xem event, tạo assignment nhanh hoặc đổi deadline.
3. Kiểm tra retry/error state khi API calendar không khả dụng.

## Việc còn treo và hạn chế đã biết

- Không thấy endpoint lịch Teacher riêng; FE ghép từ domain endpoints.
- Quyền Admin trên route chưa xác minh.
- Lịch thực tế phụ thuộc assignment/lesson dates từ BE.

## Nguồn FE

- [ScheduleView](../../src/views/schedule/ScheduleView.vue), [StudentScheduleView](../../src/views/schedule/StudentScheduleView.vue), [TeacherScheduleView](../../src/views/schedule/TeacherScheduleView.vue), [useStudentSchedule](../../src/composables/useStudentSchedule.js).
