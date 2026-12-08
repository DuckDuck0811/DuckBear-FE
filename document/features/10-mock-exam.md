# Thi thử

## Trải nghiệm

Student cấu hình một phiên thi thử, làm bài trong phòng thi, lưu câu trả lời và xem kết quả/lịch sử. Đây là luồng riêng với bài tập do giáo viên giao.

## Route và màn hình

- `/student/mock-exam`: chọn tùy chọn và bắt đầu phiên thi.
- `/student/mock-exam/:id`: phòng thi, trả lời và nộp bài.
- `/student/mock-exam/:id/result`: kết quả phiên thi.
- Views: `MockExamSetupView.vue`, `MockExamRoomView.vue`, `MockExamResultView.vue`.

## Lưu ý

Router giới hạn các route này cho `STUDENT`. API chịu trách nhiệm lưu phiên và kết quả; guard FE không phải ranh giới bảo mật. Tình trạng tích hợp production chưa được xác minh từ source.

## Nguồn

[Router](../../src/router/index.js), [mock exam service](../../src/services/mockExam.js), các view trong `src/views/student/MockExam*View.vue`; BE: [10-mock-exam.md](../../../../BE/document/features/10-mock-exam.md).
