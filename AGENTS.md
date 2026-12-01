# Hướng dẫn dành cho AI Agents (LoopBack 4)

## 1. Kiến trúc & Quy tắc cốt lõi
- Sử dụng **LoopBack 4 hiện đại** với TypeScript Strict (`strict: true`, `experimentalDecorators: true`, `emitDecoratorMetadata: true`).
- **TUYỆT ĐỐI CẤM** cú pháp LoopBack 3 cũ (`loopback()`, `server.js` kiểu cũ, `model-config.json`, file `.json` định nghĩa model/ACL).
- Áp dụng mô hình **Thin Controllers + Feature-Based Hybrid** trong `src/modules/<feature>/`:
  - `controllers/`: chỉ tiếp nhận HTTP request, gọi validation và trả về `successResponse(...)`.
  - `services/`: chứa toàn bộ business logic (`@injectable`), inject vào controller qua `@inject`.
  - `dto/`: định nghĩa `@model` DTO và schema **Zod** cho đầu vào API.
  - `entities/`: định nghĩa `@model` và `@property` cho domain entity.
  - `routes/`: barrel exports cho controllers của module.

## 2. OpenAPI, Validation & Xử lý lỗi
- Mọi endpoint bắt buộc gắn đầy đủ OpenAPI decorators (`@api`, `@get`, `@post`, `@patch`, `@del`, `@param`, `@requestBody`, `@model`, `@property`).
- Đảm bảo Swagger UI (`/docs`) chạy "Try it out" trực tiếp và `/docs-json` chứa đủ spec + `bearerAuth`.
- Không gắn `app.basePath('/api')` làm hỏng `/docs` của `@loopback/rest-explorer`; dùng `@api({ basePath: env.API_PREFIX })` trên controller.
- Validate biến môi trường trong `src/config/env.ts` và payload request bằng **Zod** fail-fast (`validateWithZod`).
- Mọi lỗi (400/422 validation, 404, 429, 500) phải đi qua `AppError` và `AppRejectProvider`.
- Định dạng JSON trả về luôn thống nhất: `{ success: boolean, data: T | null, message: string, timestamp: string }`.

## 3. Chất lượng mã nguồn, Bảo mật & Vận hành
- Lắng nghe `0.0.0.0` theo `env.PORT` (mặc định `3000` trong `.env` và `.env.example`, không hardcode cổng khác).
- Luôn bảo toàn Security Headers, CORS từ `env.CORS_ORIGIN`, Rate Limiter và Graceful Shutdown (`SIGINT`, `SIGTERM`).
- Ghi log có cấu trúc bằng **Pino** kèm `X-Request-ID` cho mọi HTTP request và lỗi server.
- Không bỏ qua lỗi TypeScript (`any` bừa bãi, `@ts-ignore`) và giữ nguyên quy tắc ESLint Flat Config + Prettier.
- Không tạo thêm file `.md`, `.log`, `.txt` ngoài 4 file quy định (`README.md`, `AGENTS.md`, `CLAUDE.md`, `.github/pull_request_template.md`).

## 4. Kiểm tra trước khi bàn giao
- Luôn chạy `npm run type-check`, `npm run lint` và `npm run build` đạt 100% không lỗi.
- Tuân thủ **Conventional Commits** (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`) theo `commitlint.config.js`.
- Kiểm tra lại Swagger UI `/docs`, OpenAPI JSON `/docs-json` và `/api/health` hoạt động bình thường.
