# Ngôn ngữ và giao diện

## i18n

- Message được tổ chức thành hai file JSON: `src/i18n/locales/vi.json` và `src/i18n/locales/en.json`. Các key được nhóm theo tính năng, ví dụ `lesson`, `classesPage`.
- `src/i18n/index.js` tạo Vue I18n ở Composition API mode (`legacy: false`), nạp cả hai locale và đặt fallback là tiếng Việt.
- Locale khởi động lấy từ `localStorage.locale` nếu giá trị là `vi` hoặc `en`; giá trị thiếu/không hợp lệ dùng `vi`.
- Trong development, cấu hình bật cảnh báo và ghi console khi thiếu key. Production tắt cảnh báo và fallback về tiếng Việt.
- Component/view dùng `useI18n()` và `t("section.key")`. Một số nơi dùng `locale` để định dạng ngày/giờ bằng `Intl`.

### Thêm message hoặc đổi ngôn ngữ

1. Thêm key tương ứng vào cả `vi.json` và `en.json`, giữ cùng cấu trúc key và placeholder.
2. Dùng `t("section.key")` trong component/view/composable đã gọi `useI18n()`.
3. Bộ chọn trong `components/shared/AppHeader.vue` gán `locale.value` và lưu locale vào `localStorage.locale`. Khi thêm locale mới cần cập nhật kiểm tra locale được chấp nhận trong `i18n/index.js` và danh sách lựa chọn trong header.

## Vuetify

`src/plugins/vuetify.js` nạp styles, toàn bộ exports `vuetify/components` và `vuetify/directives`. Vuetify được đăng ký tại `src/main.js`.

- Theme mặc định là `duckbearLight`; `duckbearDark` cũng được định nghĩa.
- Mỗi theme đặt màu semantic như `primary`, `secondary`, `success`, `warning`, `error`, `info`, `background` và `surface`, cùng một số màu mở rộng.
- Defaults được đặt tập trung cho `VBtn`, `VCard`, `VTextField`, `VSelect`, `VTextarea`, `VChip`, `VDialog`, `VExpansionPanels` và `VAlert`.
- Trong source hiện tại không tìm thấy luồng chuyển theme; dark theme mới là cấu hình có sẵn, không nên xem là chức năng đổi theme đã được nối vào UI.

## Layout và styles

- `src/layouts/StudentDashboardLayout.vue` bọc nội dung trong `v-layout`, dùng `AppHeader`, `StudentSidebar` và `v-main`. Nhiều trang học sinh và lịch học sinh sử dụng layout này.
- Layout nhận prop `gradeStyle` để áp dụng một số background theo cấp lớp; giá trị mặc định là `neutral`.
- `src/style.css` là stylesheet toàn cục, được import từ `main.js`. File đặt font stack, nền/màu cơ bản, typography, một số class tiện ích và hiệu ứng; có media query `prefers-reduced-motion`.
- Một số view/component có style scoped riêng; không có thư mục styles riêng được phát hiện trong source hiện tại.
