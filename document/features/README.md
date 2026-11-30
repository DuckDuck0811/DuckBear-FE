# Chức năng frontend

Tài liệu này mô tả các chức năng từ góc nhìn người dùng và giao diện FE. Endpoint, phân quyền BE, Prisma và migration nằm trong [tài liệu chức năng BE](https://github.com/DuckDuck0811/DuckBear---BE/tree/main/document/features/README.md).

| Chức năng | Vai trò | Trạng thái FE | Tài liệu |
| --- | --- | --- | --- |
| Vai trò và xác thực | Student, Teacher, Admin | Có route và màn hình | [00-roles-and-auth.md](00-roles-and-auth.md) |
| Sổ câu sai | Student | Có giao diện ôn, giải thích và luyện câu tương tự | [01-wrong-notebook.md](01-wrong-notebook.md) |
| Gamification | Student | Có XP, badge và leaderboard | [02-gamification.md](02-gamification.md) |
| AI Coach | Student | Có trang tổng quan và nhận xét | [03-ai-coach.md](03-ai-coach.md) |
| Thư viện học liệu | Student, Teacher, Admin | Có danh sách sách, bài đọc, tiến độ và quiz nhanh | [04-library.md](04-library.md) |
| Lịch học | Student, Teacher | Có lịch student/teacher | [05-schedule.md](05-schedule.md) |
| Nhắc nhở | Student, Teacher, Admin | Có notification UI; một số nhắc phụ thuộc BE/scheduler | [06-reminders.md](06-reminders.md) |
| Chatbot | Student, Teacher | Có widget toàn ứng dụng | [07-chatbot.md](07-chatbot.md) |
| Flashcards | Student | Có route tạo deck và review | [08-flashcards.md](08-flashcards.md) |
| Roadmap | — | Một số hạng mục khác chưa có UI | [99-roadmap.md](99-roadmap.md) |

Trạng thái chỉ phản ánh code giao diện được tìm thấy; không khẳng định môi trường production đang kết nối thành công.
