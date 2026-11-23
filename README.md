# Course Studio · Module 5

Dashboard quản lý khóa học nhiều trang bằng React, TypeScript, React Router
và TanStack Query. Nhánh `module-5` phát triển từ `module-2` theo
[đề bài trên Notion](https://app.notion.com/p/088266843376836888d701fda093d85c).

## Chạy ứng dụng

Yêu cầu Node.js **22.12+** và npm. Khởi động mock API theo
[hướng dẫn Module 5](docs/MODULE-5.md), bao gồm bước áp dụng bản vá backend.
Sau đó, tại thư mục frontend:

```sh
npm ci
npm run dev
```

Mở URL Vite in ra (mặc định `http://127.0.0.1:5173`). Các tài khoản demo dùng
mật khẩu chung được liệt kê trong hướng dẫn Module 5.

## Kiểm tra

```sh
npm run check                           # Lint, format, unit test và build
npx playwright install chromium         # Chỉ cần lần đầu
npm run test:e2e                         # Kiểm tra UI desktop và mobile
E2E_REAL_API=1 npm run test:e2e          # Thêm các luồng với mock API đang chạy
```

`src/router/` định nghĩa cây route và URL; `src/auth/` phụ trách phiên và phân
quyền; `src/features/dashboard/` chứa API khóa học, query, action và bộ lọc URL.
Trang chủ vẫn giữ các bài thực hành và hồ sơ từ module trước.

- [Module 5: cấu hình API, ghi chú bảo mật và bằng chứng phân quyền](docs/MODULE-5.md)
- [Module 2: đối chiếu DoD và tài liệu lịch sử](docs/MODULE-2.md)
