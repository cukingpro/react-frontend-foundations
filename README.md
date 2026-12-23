# Singapore Airlines · Flight Status (Project Final)

Project **Next.js App Router + TypeScript** theo [Project Final: Next.js Practical Assignment](https://app.notion.com/p/Project-Final-Next-js-Practical-Assignment-4360982fb3c480dfb049f0653fcb4148).

Màn hình được chọn là **Flight Status** trên trang chủ [Singapore Airlines Việt Nam](https://www.singaporeair.com/en_UK/vn/home/). Business entity là **Flight** (chuyến bay) với đầy đủ luồng:

- **List** `/flights`: bảng chuyến bay, search, filter, sort, pagination, summary theo trạng thái, export CSV.
- **Detail** `/flights/[id]`: toàn bộ thông tin chuyến bay, live status polling, quick status workflow, actions theo role.
- **Create** `/flights/new`: form tạo chuyến bay, validate client + server + mock backend.
- **Edit** `/flights/[id]/edit`: form được prefill dữ liệu hiện tại.
- **Login/Logout** `/login`: 3 role admin / operations / viewer với session cookie httpOnly.

## Screenshots

### Đăng nhập & chọn role demo

![Trang đăng nhập Flight Status với các tài khoản demo theo role](docs/screenshots/login.png)

### Danh sách chuyến bay (list screen)

![Flight status board với summary theo trạng thái, bộ lọc URL, bảng chuyến bay và phân trang](docs/screenshots/flights-list.png)

### Chi tiết chuyến bay & live status

![Chi tiết chuyến bay SQ 185 với live status polling, status workflow và quyền theo role](docs/screenshots/flight-detail.png)

### Form tạo / sửa chuyến bay

![Form tạo chuyến bay với các field text, select, date, time, number, checkbox và textarea](docs/screenshots/flight-form.png)

### Giao diện mobile

<img src="docs/screenshots/flights-mobile.png" alt="Giao diện Flight Status trên mobile với thanh điều hướng và các thẻ summary responsive" width="390" />

Ảnh được chụp từ production build bằng `scripts/capture-screenshots.mjs`. Có thể chụp lại khi mock API và app đang chạy ở cổng 3100: `SCREENSHOT_BASE_URL=http://127.0.0.1:3100 node scripts/capture-screenshots.mjs`.

## Chạy nhanh

Yêu cầu **Node.js >= 22.12** và npm.

```sh
npm ci
npm run dev
```

`npm run dev` chạy đồng thời:

- **Mock API** (Hono, in-memory): `http://127.0.0.1:4000`
- **Next.js**: `http://127.0.0.1:3000` (mở trang login và chọn role demo)

Có thể chạy riêng mock API bằng `npm run mock:api`.

### Tài khoản demo

| Role | Email | Mật khẩu | Quyền |
| --- | --- | --- | --- |
| **Administrator** | `admin@sqdemo.dev` | `admin123` | Đọc, tạo, sửa, xóa, đổi trạng thái, export CSV |
| **Operations** | `ops@sqdemo.dev` | `ops123` | Đọc, tạo, sửa, đổi trạng thái, export CSV — **không được xóa** |
| **Viewer** | `viewer@sqdemo.dev` | `viewer123` | Chỉ đọc; không thấy nút tạo/sửa/xóa/đổi trạng thái/export |

Trang login có nút chọn nhanh từng role để điền sẵn credentials.

### Scripts

| Lệnh | Công dụng |
| --- | --- |
| `npm run dev` | Chạy mock API + Next dev server |
| `npm run mock:api` | Chỉ chạy mock backend tại cổng 4000 |
| `npm run build` | Production build (có type-check) |
| `npm run start` | Chạy production server (cần mock API đang chạy) |
| `npm run lint` | ESLint + Next/TypeScript/React Hooks rules, không cho warning |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests + component tests (Vitest + RTL) |
| `npm run test:e2e` | Playwright E2E, tự khởi động mock API và Next dev cổng 3100 |
| `npm run check` | Lint → typecheck → test → build |

Lần đầu chạy E2E:

```sh
npx playwright install chromium
npm run test:e2e
```

## Environment

Các biến môi trường đều là **server-only** (không có prefix `NEXT_PUBLIC_`):

| Biến | Ý nghĩa |
| --- | --- |
| `API_BASE_URL` | Base URL của mock backend, ví dụ `http://127.0.0.1:4000` |
| `API_TOKEN` | Bearer token server-to-server gọi mock backend |
| `SESSION_SECRET` | Secret >= 32 ký tự để ký HMAC session cookie |
| `MOCK_API_PORT` | Cổng mock API (mặc định 4000) |

`.env.example` liệt kê đủ biến với placeholder. File `.env` trong repo chỉ chứa **giá trị dev local**, không phải secret thật; khi triển khai thật phải thay toàn bộ. `lib/env.ts` validate env bằng Zod ngay khi module được import (API client, token/session, mock API), thiếu hoặc sai định dạng sẽ fail startup. `API_TOKEN` và `SESSION_SECRET` không bao giờ được gửi xuống browser.

## Kiến trúc

```text
app/
├── layout.tsx                     # Font next/font, metadata gốc
├── page.tsx                       # Redirect /flights
├── error.tsx / not-found.tsx      # Global error / 404
├── globals.css                    # Tailwind v4 + shadcn theme + SIA palette
├── (auth)/
│   ├── layout.tsx                 # Public layout: branding + next/image hero
│   └── login/page.tsx             # Server Component + metadata/loading/error
├── (dashboard)/
│   ├── layout.tsx                 # Protected layout: requireSession + AppHeader
│   └── flights/
│       ├── page.tsx               # List page (Server Component)
│       ├── loading.tsx / error.tsx
│       ├── new/page.tsx           # Static create route
│       ├── new/loading.tsx / error.tsx
│       └── [id]/
│           ├── page.tsx           # Dynamic detail route
│           ├── loading.tsx / error.tsx / not-found.tsx
│           └── edit/page.tsx      # Dynamic edit route + loading/error
├── api/flights/[id]/status/route.ts   # GET live status cho TanStack Query polling
└── api/flights/export/route.ts        # GET CSV export có auth + filters
components/
├── ui/                            # shadcn/ui style: button, input, label, badge,
│                                  # card, alert, alert-dialog, native-select, skeleton, textarea
├── common/                        # Brand, AppHeader, MainNav, LogoutButton, Footer, RouteError
├── providers/                     # ToastProvider (sonner), QueryProvider (TanStack Query)
├── auth/LoginForm.tsx
└── flights/                       # FlightFilters, FlightTable (server), FlightForm,
                                   # FlightSummary, FlightPagination, FlightStatusBadge,
                                   # DeleteFlightDialog, StatusWorkflow, LiveStatusPanel,
                                   # FlightSkeletons, ForbiddenState, EmptyState, Hero
lib/
├── env.ts                         # Zod env validation
├── api/client.ts                  # Typed server-only API layer (apiFetch<T>)
├── api/errors.ts                  # Error classes map theo HTTP status
├── data/flights.ts, auth.ts       # Data Access Layer (server-only) + DTO mapping
├── actions/flights.ts, auth.ts    # Server Actions có permission + Zod
├── auth/                          # permissions (can), token/session, redirect sanitizer, schema
└── flights/                       # constants, types, schema (Zod), search-params, format, csv, form
mock-api/
├── server.ts                      # Hono mock backend: auth + CRUD + list/summary + status
└── seed.ts                        # 40 chuyến bay mẫu qua nhiều ngày/trạng thái
proxy.ts                           # Next 16 Proxy: redirect session + safe next
tests/setup.ts
**/*.test.ts(x)                    # Unit tests + component tests
e2e/flight-status.spec.ts          # Playwright E2E
.github/workflows/ci.yml           # CI: lint, typecheck, test, build, e2e
```

### Data model & validation

Entity `Flight` có các trường:

| Trường | Kiểu input | Ghi chú |
| --- | --- | --- |
| `flightNumber` | text | `SQ` + 1–4 chữ số; unique theo `departureDate` (backend trả 409) |
| `origin`, `destination` | select | 20 sân bay; **business rule: destination khác origin** |
| `departureDate`, `arrivalDate` | date | ngày hợp lệ `YYYY-MM-DD` |
| `departureTime`, `arrivalTime` | time | **business rule: arrival phải sau departure** (hỗ trợ chuyến qua đêm) |
| `terminal` | select | T1–T4 |
| `gate` | text | pattern `A12` |
| `aircraft` | select | A350-900, A350-900ULR, A380-800, B777-300ER, B787-10 |
| `status` | select | scheduled / boarding / departed / landed / delayed / cancelled |
| `delayMinutes` | number | 0–720; **business rule: delayed cần >= 15 phút**; cancelled phải = 0 |
| `notifyPassengers` | checkbox | có gửi cập nhật cho hành khách không |
| `notes` | textarea | tối đa 500 ký tự |

`lib/flights/schema.ts` export `flightFormSchema` dùng chung: React Hook Form resolver ở client, validate lại trong Server Action, và mock backend cũng validate lại bằng chính schema này trước khi lưu. Ngoài ra backend kiểm tra uniqueness của `flightNumber + departureDate` và trả lỗi 409 với `fieldErrors.flightNumber`; lỗi được map về đúng field trên form.

### Phân quyền (RBAC)

Một hàm trung tâm `can(role, permission)` trong `lib/auth/permissions.ts` được dùng ở mọi page, Server Action và Route Handler. Layout hoặc `proxy.ts` chỉ là lớp redirect/UX, không thay thế kiểm tra server-side.

| Permission | admin | operations | viewer |
| --- | --- | --- | --- |
| `flight:read` | ✅ | ✅ | ✅ |
| `flight:create` | ✅ | ✅ | ❌ |
| `flight:update` | ✅ | ✅ | ❌ |
| `flight:delete` | ✅ | ❌ | ❌ |
| `flight:status` | ✅ | ✅ | ❌ |
| `flight:export` | ✅ | ✅ | ❌ |

- Session cookie `sq_flight_session`: HMAC-SHA256 signed token, `httpOnly`, `SameSite=Lax`, `path=/`, hết hạn sau 8 giờ; token không lưu localStorage và không truyền xuống Client Component.
- `proxy.ts` đọc cookie, verify chữ ký/hạn, redirect user chưa đăng nhập đến `/login?next=<safe path>`; `sanitizeNextPath` chặn open redirect (external URL, `//`, backslash, `/login` loop).
- Page/Server Action/Route Handler đều gọi `getSession()` + `can()`. Mutation khi session hết hạn sẽ `redirect('/login?next=...')`; `redirect()` không bị bọc trong `try/catch`.
- Bằng chứng chống replay mutation: `lib/actions/flights.test.ts` gọi trực tiếp các Server Action create/update/delete/status với session viewer và xác nhận tất cả trả `FORBIDDEN`, không gọi data layer. E2E cũng kiểm tra viewer mở `/flights/new`, `/flights/[id]/edit` thấy UI 403 và gọi `/api/flights/export` nhận HTTP 403.

### Server / Client Component boundaries

Pages, layouts và bảng dữ liệu (`FlightTable`) đều là **Server Component**; không có `'use client'` trong bất kỳ `page.tsx` hay `layout.tsx` nào. Props truyền xuống Client Component là DTO/giá trị serializable (`FlightDTO`, `FlightListQuery`, role, `next`), không truyền raw API response hay token.

Danh sách **mọi Client Component** và lý do:

| File | Vì sao cần Client Component |
| --- | --- |
| `components/auth/login-form.tsx` | Form controlled với RHF + Zod, pending state và nút điền demo credentials. |
| `components/common/main-nav.tsx` | Dùng `usePathname()` để đánh dấu active link theo URL hiện tại. |
| `components/common/logout-button.tsx` | Dùng `useFormStatus()` để hiển thị trạng thái đang đăng xuất. |
| `components/flights/flight-filters.tsx` | Cập nhật URL bằng `router.push`, debounce search, `useTransition` pending indicator. |
| `components/flights/flight-form.tsx` | React Hook Form + zodResolver, pending state, map lỗi server về field và hiển thị toast. |
| `components/flights/delete-flight-dialog.tsx` | AlertDialog shadcn/ui mở/đóng, gọi Server Action xóa và toast. |
| `components/flights/status-workflow.tsx` | Nút quick action gọi Server Action đổi trạng thái; dialog xác nhận khi cancel chuyến. |
| `components/flights/live-status-panel.tsx` | TanStack Query polling 15 giây + nút refresh, dùng trình duyệt fetch Route Handler. |
| `components/providers/toast-provider.tsx` | Provider của sonner đặt thấp trong cây (dashboard layout). |
| `components/providers/query-provider.tsx` | Tạo `QueryClient` theo từng phiên/mount, chỉ bọc phần live status. |
| `components/common/route-error.tsx` | Error boundary UI cần `reset()` callback từ Next.js. |
| `components/ui/label.tsx`, `components/ui/alert-dialog.tsx` | Radix UI primitives của shadcn/ui dùng state/context phía client. |
| `app/error.tsx` và các `error.tsx` theo route | Next.js yêu cầu error boundary là Client Component để nhận `reset`. |

### Data layer, mock backend & error mapping

- Mọi lời gọi backend đi qua `lib/api/client.ts` (`import 'server-only'`, `apiFetch<T>`), gắn `Authorization: Bearer API_TOKEN`, `cache: 'no-store'`, timeout 10 giây.
- `lib/data/flights.ts` và `lib/data/auth.ts` là Data Access Layer: gọi `apiFetch<T>`, map response sang `FlightDTO` (chỉ giữ field cần thiết), xử lý 404 khi lấy detail (`getFlight` trả `null` để page gọi `notFound()`).
- Server Components gọi trực tiếp data layer, **không** fetch Route Handler của chính Next.js. Mock backend là process Hono riêng (`mock-api/server.ts`), nghe ở cổng 4000, nên đúng mô hình "mock backend được gọi từ server".
- Mock backend endpoints (đều cần Bearer `API_TOKEN` trừ `/health`):
  - `POST /api/auth/login` — trả user theo role.
  - `GET /api/flights` — search/filter/sort/**pagination phía backend** (`page`, `pageSize`).
  - `GET /api/flights/summary` — counts theo status, phục vụ summary cards ở Suspense boundary riêng.
  - `GET /api/flights/:id` — detail, 404 nếu không tồn tại.
  - `POST /api/flights` — validate bằng Zod + unique conflict 409.
  - `PATCH /api/flights/:id` — update + unique conflict 409.
  - `PATCH /api/flights/:id/status` — quick status workflow.
  - `DELETE /api/flights/:id` — xóa, 404 nếu không tồn tại.
- Mapping lỗi trong `lib/api/client.ts`: `401 → UnauthenticatedError`, `403 → ForbiddenError`, `404 → NotFoundError`, `409/422 → ValidationError` (kèm `fieldErrors`), còn lại/network/timeout → log server bằng `console.error` và throw `SystemError` với message chung; user không thấy stack trace hay raw backend message.
- **Server Actions** được dùng cho toàn bộ mutation create/update/delete/status (R6). **Route Handlers** chỉ dùng cho 2 nhu cầu đọc đặc thù cần HTTP endpoint từ browser: `GET /api/flights/[id]/status` (TanStack Query polling) và `GET /api/flights/export` (tải CSV). Cả hai đều tự kiểm tra session + permission, vì `/api` được loại khỏi matcher của `proxy.ts`.
- Sau mutation: gọi `revalidatePath('/flights')` và `revalidatePath('/flights/[id]')`; client gọi thêm `router.refresh()`; live status polling tự lấy dữ liệu mới. Không cần reload thủ công.

### URL state cho list screen

Tất cả trạng thái list nằm trong `searchParams` và được `parseFlightSearchParams` parse/validate với default an toàn; không có bản sao query trong `useState`. `FlightFilters` chỉ giữ DOM value của input search (uncontrolled) để debounce 350ms, còn nguồn sự thật là URL.

| Param | Default | Giá trị hợp lệ |
| --- | --- | --- |
| `q` | `''` | chuỗi tối đa 80 ký tự |
| `mode` | `route` | `route` \| `flight` (Route / Flight number toggle như SIA) |
| `status` | `all` | `all` hoặc 6 status |
| `origin`, `destination` | `''` | mã sân bay trong danh sách |
| `departureDate` | `''` | ngày hợp lệ `YYYY-MM-DD` |
| `sort` | `departureDate` | `departureDate` \| `flightNumber` \| `destination` \| `status` |
| `order` | `asc` | `asc` \| `desc` |
| `page` | `1` | số nguyên >= 1 |
| `pageSize` | `8` | 8 \| 12 \| 20 |

Giá trị sai (ví dụ `status=nonsense&page=abc&sort=invalid`) tự fallback về default, không crash. Đổi filter/sort/pageSize hoặc search đều reset `page=1`. Refresh, chia sẻ URL, Back/Forward và luồng list → detail → Back đều giữ nguyên filter; pagination là backend pagination.

### UI/UX states & accessibility

- **Loading**: `loading.tsx` skeleton cho list/detail/form/login; `<Suspense>` skeleton riêng cho summary và table; nút submit/form hiển thị spinner + disabled khi pending.
- **Toast**: sonner `Toaster` (có `aria-live` vùng thông báo) cho success/failure của create/update/delete/status; form-level error và field error có `role="alert"`.
- **Field errors**: message dưới từng field, input có `aria-invalid` và `aria-describedby` trỏ tới id lỗi; lỗi từ backend 409 xuất hiện đúng field `flightNumber`.
- **Form-level error**: `Alert` role="alert" ở đầu form cho lỗi không thuộc field; input được giữ nguyên sau khi submit lỗi.
- **Empty / No results**: Server Component render `FlightEmptyState`; khi có filter hiển thị nút **Clear filters**, khi chưa có dữ liệu hiển thị nút tạo chuyến (nếu có quyền).
- **Not found**: `app/(dashboard)/flights/[id]/not-found.tsx` với nội dung 404 riêng và link về list; gọi `notFound()` khi id sai định dạng hoặc không tồn tại; có global `app/not-found.tsx`.
- **System error**: `error.tsx` ở từng route + `RouteError` có nút **Try again** gọi `reset()`.
- **No permission**: `ForbiddenState` hiển thị badge `403 · Forbidden` khi viewer mở `/flights/new` hoặc `/flights/[id]/edit`; action bị ẩn khỏi UI.
- **Confirmation**: `DeleteFlightDialog` ("Delete flight SQ 186?") và cancel-flight dialog ("Cancel flight SQ 176?") dùng Radix AlertDialog/shadcn: nêu rõ tên chuyến, có nút hủy (Keep flight / đóng bằng Escape), focus return do Radix đảm bảo.
- **A11y**: skip link, semantic `header/nav/main/section/footer/table/caption/th scope`, label cho mọi field, focus-visible ring, `aria-current` cho nav/pagination, reduced-motion CSS. Dialog và AlertDialog đóng bằng Escape và trả focus.
- **Metadata**: mỗi route có `export const metadata` title/description riêng (`/login`, `/flights`, `/flights/new`, `/flights/[id]`, edit, not-found).

### Mapping yêu cầu Notion

#### Part 1 — Required Elements

| Element | Triển khai |
| --- | --- |
| **E1** List | `/flights` table server-rendered; search route/flight number debounced; filter status/origin/destination/date; sort + direction; backend pagination; summary cards theo status |
| **E2** Detail | `/flights/[id]` đầy đủ thông tin; actions edit/delete/status theo role; live status panel |
| **E3** Form | `/flights/new` + `/flights/[id]/edit`; 14 field với text/select/date/time/number/checkbox/textarea; 5+ validation rules gồm nhiều business rules; edit prefill |
| **E4** Confirmation | Dialog xóa chuyến và dialog cancel chuyến nêu tên chuyến, có nút hủy |
| **E5** States | Skeleton/loading, pending button, toast success/failure, field error, form error, empty, no results + Clear filters, 404, 403, system error + Try again |
| **E6** Roles | 3 role admin/operations/viewer; login/logout; UI ẩn/hiện action theo role; 403 state |
| **E7** API | Dữ liệu từ mock backend Hono qua typed API layer server-only; CRUD + list/detail |
| **E8** URL | Filter/search/sort/page nằm trong URL; refresh/share/Back/Forward giữ trạng thái |

Recommended đã triển khai thêm: **E10** status workflow quick actions + confirm, **E14** summary counts theo status, **E15** export CSV theo filter hiện tại; dialog xác nhận dùng shadcn/ui AlertDialog (client dialog). E9 quick view/modal record nâng cao (intercepting routes), E11 upload, E12 dependent fields, E13 bulk actions không triển khai (không bắt buộc).

#### Part 2 — Must-Have

| Requirement | Triển khai / kiểm chứng |
| --- | --- |
| **R1** App Router & route states | Route groups `(auth)` và `(dashboard)`; nav active; dynamic `[id]`, static `new`; `loading.tsx` + `error.tsx` cho từng main route (kể cả login); `notFound()` + `not-found.tsx`; `params`/`searchParams` là Promise và đã await |
| **R2** Server/Client boundaries | Pages/layouts/`FlightTable` là Server Component; không có `'use client'` trong page/layout; props là DTO; providers đặt thấp; danh sách Client Component ở trên |
| **R3** Data layer | `lib/api/client.ts` + `lib/data/*` server-only; Server Components gọi data layer trực tiếp; env server-only validate bằng Zod; map lỗi 404/403/409/422/5xx; summary & list ở 2 Suspense boundary độc lập |
| **R4** URL state | SearchParams là single source of truth; parser validate + default; debounce 350ms; filter reset page 1; back/forward/refresh/share/list→detail→back giữ state; backend pagination nhận `page`/`pageSize`; unit tests cho parser |
| **R5** Forms | RHF + zodResolver ở client; cùng schema validate lại trong Server Action và mock backend; backend 409 map đúng field; nút pending disabled; giữ input sau lỗi; label + `aria-invalid` + `aria-describedby`; edit prefill |
| **R6** Mutations | Server Actions create/update/delete/status; confirmation dialog cho delete và cancel; `revalidatePath` + `router.refresh()`; toast feedback; `redirect()`/`notFound()` không nằm trong `try/catch`; log server bằng `console.error`, user nhận message chung |
| **R7** Auth & RBAC | Cookie httpOnly SameSite ký HMAC; `proxy.ts` redirect kèm `next` an toàn; `can()` check ở page/action/route handler; UI hide/disable action; 403 state; E2E + unit test demonstrating viewer bị chặn mutation kể cả khi gọi trực tiếp |
| **R8** UI/UX & a11y | Tailwind v4 + shadcn/ui style; đủ mọi state; keyboard/focus/dialog Escape/focus return; `role="alert"`/`aria-live`; metadata cho từng route |
| **R9** Code quality & tests | `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` pass; không dùng `any`, không còn `console.log`; unit tests cho Zod schema/business rule, `can()`, searchParams parser, redirect sanitizer, Server Action permission; component test cho `FlightForm`; E2E Playwright; CI workflow |
| **R10** Legacy notes | Xem mục **Legacy notes** bên dưới |

#### Should-Have đã chọn (>= 2)

- **S1 — TanStack Query**: `LiveStatusPanel` polling `/api/flights/[id]/status` mỗi 15 giây, `QueryClient` tạo theo từng mount trong `QueryProvider` (per browser session/tab). Lý do server fetching không đủ: trạng thái chuyến bay phải tự cập nhật định kỳ khi người dùng đang mở trang detail mà không reload toàn trang; server chỉ render snapshot ban đầu.
- **S2 — next/image + next/font**: `app/(auth)/layout.tsx` dùng `next/image` cho hero illustration, `next.config.ts` cấu hình `remotePatterns` cho `images.unsplash.com`; `app/layout.tsx` dùng `next/font/google` (`Plus_Jakarta_Sans`) với `display: 'swap'` và CSS variable, giảm layout shift.
- **S5 — Playwright E2E**: `e2e/flight-status.spec.ts` có main journey admin (login → URL filter → create → find → edit → confirm delete), test viewer không thấy nút tạo và nhận 403, test operations role + status workflow + export, test 404/invalid URL params, test conflict 409 map field.

### Tests & CI

- Unit tests:
  - `lib/flights/schema.test.ts`: validation rules + business rules (origin/destination, arrival sau departure, delayed >= 15, cancelled không delay, format flight number/gate, required fields).
  - `lib/auth/permissions.test.ts`: ma trận `can()` cho 3 role.
  - `lib/flights/search-params.test.ts`: parse/fallback/round-trip/build params/hasActiveFilters.
  - `lib/auth/redirect.test.ts`: chống open redirect và login loop.
  - `lib/actions/flights.test.ts`: gọi trực tiếp Server Action để chứng minh viewer/operations bị chặn mutation, admin được phép, unauth redirect login, server validate lại Zod.
- Component tests (`components/flights/flight-form.test.tsx`): hiển thị lỗi dưới field, lỗi business rule, disable submit khi pending, giữ input và map lỗi backend về field, form-level error.
- E2E (`e2e/flight-status.spec.ts`): chạy với mock API + Next dev tự động qua `playwright.config.ts`.
- CI: `.github/workflows/ci.yml` chạy trên mỗi push/pull request: `npm ci` → `lint` → `typecheck` → `test` → `build`; job E2E cài Chromium và chạy `npm run test:e2e`.

## Legacy notes

Nhiều codebase công ty vẫn dùng Next.js 14/15 hoặc Pages Router. Các khác biệt chính và cách nhận biết:

### 1. `middleware.ts` vs `proxy.ts`

Next.js 16 đổi tên Middleware thành Proxy; `proxy` luôn chạy Node.js runtime, không cấu hình `runtime` trong config. Code cũ:

```ts
// middleware.ts (Next <= 15)
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (!request.cookies.get('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/flights/:path*'] };
```

Code mới trong project này (`proxy.ts`):

```ts
// proxy.ts (Next 16)
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const session = verifySession(request.cookies.get('sq_flight_session')?.value);
  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|images|api).*)'] };
```

### 2. `params` / `searchParams` là object thường vs Promise

Từ Next.js 15, `params` và `searchParams` trong Page/Route Handler là Promise (bắt buộc await khi bật Cache Components):

```tsx
// Cũ (Next <= 14)
export default function Page({ params, searchParams }: { params: { id: string }; searchParams: { page?: string } }) {
  return <Detail id={params.id} page={Number(searchParams.page ?? 1)} />;
}
```

```tsx
// Mới (Next 15/16) — áp dụng trong app/(dashboard)/flights/[id]/page.tsx
export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page } = await searchParams;
  return <Detail id={id} page={Number(page ?? 1)} />;
}
```

Route Handler cũng vậy: `export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) { const { id } = await params; ... }`.

### 3. Caching cũ (`fetch(..., { next: { revalidate, tags } })`, `dynamic = 'force-dynamic'`) vs model hiện tại

Next.js 14 mặc định cache `fetch`, nên code cũ thường:

```ts
// Cũ (Next <= 14)
const res = await fetch('https://api.example.com/flights', {
  next: { revalidate: 60, tags: ['flights'] },
});
```
```ts
// Cũ: opt-out toàn route
export const dynamic = 'force-dynamic';
```

Next.js 16 mặc định `fetch` **không cache**; route có đọc cookie/session là dynamic. Project này không bật Cache Components, dùng fetch tươi `cache: 'no-store'` trong `lib/api/client.ts` và revalidate sau mutation:

```ts
// Mới (Next 16, không bật cacheComponents)
export const dynamic = 'force-dynamic';
const res = await fetch(url, { cache: 'no-store' });
// Sau mutation:
revalidatePath('/flights');
```

Nếu bật `cacheComponents: true` trong `next.config.ts`, cache được opt-in tường minh bằng directive `'use cache'` kèm `cacheLife`/`cacheTag`; dữ liệu động nên bọc trong `<Suspense>` để stream, và invalidation dùng `revalidateTag`/`updateTag`/`revalidatePath`:

```ts
import { cacheLife, cacheTag } from 'next/cache';

async function getFlight(id: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag(`flight-${id}`);
  return db.flights.find(id);
}
```

### 4. Pages Router vs App Router — cách nhận biết

| Dấu hiệu | Pages Router (cũ) | App Router (project này) |
| --- | --- | --- |
| Thư mục route | `pages/index.tsx`, `pages/flights/[id].tsx` | `app/page.tsx`, `app/(dashboard)/flights/[id]/page.tsx` |
| Data fetching | `getServerSideProps`, `getStaticProps`, `getStaticPaths` | `async` Server Components, data layer gọi trực tiếp |
| Navigation hooks | `next/router` (`useRouter`) | `next/navigation` (`useRouter`, `usePathname`, `redirect`, `notFound`) |
| Layout | `_app.tsx` bọc toàn bộ | `layout.tsx` lồng nhau theo route group/segment |
| Loading/Error | Tự xử lý trong component | `loading.tsx`, `error.tsx`, `not-found.tsx` |
| Mutations | `pages/api/*` Route Handlers | Server Actions (`'use server'`) hoặc Route Handler `app/**/route.ts` |

## Ghi chú thêm

- Mock backend lưu dữ liệu **in-memory**; restart mock API sẽ seed lại 40 chuyến bay mẫu. Đây là lựa chọn có chủ đích cho bài tập frontend/Next.js, không phải database production.
- Không có secret thật trong repo; `.env` chỉ dùng cho local demo.
- Nếu cổng 4000/3000/3100 đang bận, đổi `MOCK_API_PORT` và `API_BASE_URL` tương ứng trong `.env.local`, hoặc đổi port khi chạy thủ công.
