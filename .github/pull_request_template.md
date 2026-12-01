## Mô tả thay đổi
<!-- Mô tả ngắn gọn mục đích của PR và những gì đã thay đổi -->

## Loại thay đổi
- [ ] `feat`: Tính năng mới
- [ ] `fix`: Sửa lỗi
- [ ] `refactor`: Tái cấu trúc mã nguồn (không đổi hành vi)
- [ ] `docs`: Cập nhật tài liệu
- [ ] `chore`: Cập nhật cấu hình / dependencies / CI

## Checklist kiểm tra
- [ ] Tuân thủ kiến trúc LoopBack 4 (Thin Controllers + Feature-Based Hybrid, không dùng LB3)
- [ ] Đã khai báo đầy đủ OpenAPI/Swagger decorators và kiểm tra trên `/docs`
- [ ] Đã validate dữ liệu đầu vào bằng Zod và xử lý lỗi qua `AppError` / `AppRejectProvider`
- [ ] Đã chạy `npm run type-check`, `npm run lint`, `npm run build` thành công (0 errors)
- [ ] Commit message tuân thủ Conventional Commits
