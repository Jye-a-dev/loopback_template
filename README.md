# LoopBack 4 Production Template

Template backend Node.js / TypeScript Strict sử dụng **LoopBack 4** theo kiến trúc **Thin Controllers + Feature-Based Hybrid**, tích hợp sẵn OpenAPI 3.0 / Swagger UI, Zod validation fail-fast, Pino structured logging, Security Headers, Rate Limiter và quy chuẩn đồng bộ đội nhóm (ESLint Flat Config, Prettier, Husky v9, Commitlint).

---

## 1. Tổng quan & Công nghệ sử dụng

| Công nghệ | Phiên bản cài đặt | Vai trò |
| --- | --- | --- |
| `@loopback/core` | `7.0.15` | IoC Container, Dependency Injection (`@inject`), Lifecycle |
| `@loopback/rest` | `15.0.16` | HTTP Server, Routing, OpenAPI 3.0, Middleware Sequence |
| `@loopback/rest-explorer` | `9.0.1` | Swagger UI tích hợp tại `/docs` |
| `@loopback/boot` | `9.0.1` | Tự động nạp Controllers & Services theo convention |
| `@loopback/repository` | `9.0.1` | `@model`, `@property`, `Entity` & Repository abstractions |
| `@loopback/service-proxy` | `9.0.1` | Service bindings & tích hợp dịch vụ ngoài |
| `typescript` | `6.0.3` | TypeScript Strict Mode (`strict: true`, decorators metadata) |
| `zod` | `4.6.7` | Validate biến môi trường fail-fast & request payload |
| `dotenv` | `18.0.10` | Nạp cấu hình từ `.env` |
| `pino` / `pino-pretty` | `10.4.0` / `13.2.0` | Structured JSON logging gắn `X-Request-ID` |
| `tsx` | `4.23.15` | Chạy TypeScript dev server nóng (`watch`) |
| `eslint` / `typescript-eslint` | `10.16.0` / `8.74.0` | Lint code với ESLint Flat Config (`eslint.config.mjs`) |
| `prettier` / `eslint-config-prettier` | `3.10.1` / `10.1.9` | Format code thống nhất |
| `husky` / `lint-staged` | `9.1.7` / `17.6.3` | Git hooks `pre-commit` kiểm tra code trước khi commit |
| `@commitlint/cli` | `21.3.0` | Kiểm tra commit message theo Conventional Commits |

---

## 2. Yêu cầu hệ thống

- **Node.js**: `>= 22.x` (khuyên dùng bản LTS khớp `.nvmrc` = `22`)
- **npm**: `>= 10.x`
- **Git**: `>= 2.x` (để kích hoạt Husky hooks)

---

## 3. Bắt đầu nhanh (Quick Start)

```bash
# 1. Cài đặt dependencies & kích hoạt Husky
npm install

# 2. Tạo file .env từ mẫu (giữ nguyên PORT=3000)
cp .env.example .env

# 3. Chạy chế độ development (hot-reload)
npm run dev

# 4. Kiểm tra build production
npm run type-check
npm run lint
npm run build
npm start
```

Sau khi khởi động tại `http://localhost:3000`:
- **Health Check**: `GET http://localhost:3000/api/health`
- **Example CRUD**: `GET|POST|PATCH|DELETE http://localhost:3000/api/examples`
- **Swagger UI**: `http://localhost:3000/docs`
- **OpenAPI JSON**: `http://localhost:3000/docs-json` và `http://localhost:3000/openapi.json`

---

## 4. Biến môi trường

| Biến | Mặc định | Mô tả |
| --- | --- | --- |
| `NODE_ENV` | `development` | Môi trường chạy (`development` \| `test` \| `production`) |
| `PORT` | `3000` | Cổng lắng nghe HTTP của ứng dụng (mặc định `3000`) |
| `APP_URL` | `http://localhost:3000` | Base URL công khai của dịch vụ |
| `API_PREFIX` | `/api` | Tiền tố route cho REST API controllers |
| `SWAGGER_PATH` | `/docs` | Đường dẫn phục vụ Swagger UI (tách biệt khỏi `API_PREFIX`) |
| `CORS_ORIGIN` | `*` | Nguồn CORS cho phép (`*` hoặc danh sách cách nhau bởi dấu phẩy) |

> Ứng dụng sử dụng `zod` tại `src/config/env.ts` để kiểm tra fail-fast ngay khi khởi động: nếu biến môi trường sai định dạng, tiến trình sẽ thoát kèm thông báo lỗi rõ ràng.

---

## 5. Cấu trúc thư mục & Quy tắc phân lớp

```text
src/
├── config/
│   └── env.ts                    # Load & validate env bằng Zod (fail-fast)
├── common/
│   ├── errors/                   # AppError & HTTP error classes
│   ├── logger/                   # Pino logger cấu hình dev/prod
│   ├── middleware/               # Security headers, X-Request-ID logger, Rate limiter
│   ├── openapi/                  # SecuritySpecEnhancer (bearerAuth JWT)
│   ├── providers/                # AppRejectProvider (Global Error Handler)
│   ├── responses/                # Unified ApiResponse helper & OpenAPI schema
│   ├── validation/               # validateWithZod helper
│   └── index.ts
├── modules/
│   └── example/
│       ├── controllers/          # Thin controllers (@api, @get, @post, @patch, @del)
│       ├── dto/                  # @model DTOs + Zod validation schemas
│       ├── entities/             # @model Entity definitions
│       ├── routes/               # Barrel route exports
│       ├── services/             # Business logic & in-memory store (@injectable)
│       └── index.ts
├── sequence.ts                   # AppSequence (MiddlewareSequence)
├── application.ts                # Khởi tạo RestApplication, Explorer, Middleware, Boot
└── index.ts                      # Entrypoint lắng nghe 0.0.0.0 & graceful shutdown
```

**Quy tắc phân lớp**:
- **Controllers** phải mỏng (Thin Controllers): chỉ nhận request, gọi `validateWithZod`, ủy quyền sang Service và trả về `successResponse(...)`.
- **Services** chứa toàn bộ business logic, quản lý dữ liệu và ném `AppError` khi có lỗi nghiệp vụ.
- **Mọi API** bắt buộc khai báo đầy đủ OpenAPI decorators (`@api`, `@get`, `@post`, `@patch`, `@del`, `@requestBody`, `@param`, `@model`, `@property`) để Swagger UI hoạt động trực tiếp.
- **Không dùng cú pháp LoopBack 3** (`loopback()`, `model-config.json`, file JSON định nghĩa model cũ).

---

## 6. Scripts & Conventional Commits

| Script | Lệnh | Mô tả |
| --- | --- | --- |
| `npm run dev` | `tsx watch src/index.ts` | Chạy server dev với hot reload |
| `npm run build` | `tsc` | Biên dịch TypeScript ra thư mục `dist/` |
| `npm start` | `node dist/index.js` | Chạy bản build production |
| `npm run type-check` | `tsc --noEmit` | Kiểm tra kiểu TypeScript strict |
| `npm run lint` | `eslint .` | Kiểm tra quy tắc ESLint |
| `npm run format` | `prettier --write "src/**/*.ts"` | Format toàn bộ source TypeScript |
| `npm run prepare` | `husky` | Cài đặt Git hooks |

**Quy chuẩn Commit (`commitlint`)**: tuân thủ Conventional Commits:
- `feat(example): add pagination to list endpoint`
- `fix(env): handle trailing slash in API_PREFIX`
- `docs(readme): update environment variables table`
- `chore(deps): upgrade loopback packages`
