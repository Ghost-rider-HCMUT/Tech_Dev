# Template Luật Kiến Trúc `AGENTS.md` / `.cursorrules` (Chuẩn N-Layer Laravel 11/12+)

> **Cách dùng:** Bấm nút **Sao chép** ở góc phải khung code bên dưới, tạo file tên `AGENTS.md` (hoặc `.cursorrules` / `CLAUDE.md`) đặt ngay tại **thư mục gốc (root)** của dự án Laravel. Từ thời điểm đó, mọi công cụ AI (Cursor, Antigravity, Claude Code, Copilot) sẽ tự động sinh code đúng chuẩn 4 tầng N-Layer doanh nghiệp!

---

## Bản Mẫu Chuẩn Doanh Nghiệp (Copy-Paste Ngay)

```markdown
# Laravel Enterprise N-Layer Architecture Rules (Laravel 11/12+ · PHP 8.2+)

## 1. Core Principles & Framework Version
- Target **Laravel 11/12+** streamlined structure (`bootstrap/app.php`).
- **NEVER** create legacy `app/Http/Kernel.php` or `app/Exceptions/Handler.php`. Register middleware aliases, rate limiters, and API exception rendering inside `bootstrap/app.php`.
- Always use strict PHP 8.2+ typing (`declare(strict_types=1);` where appropriate, explicit parameter/return types, `readonly` properties, PHP Backed Enums for status/state fields).

## 2. Strict 4-Layer N-Layer Architecture
Every feature MUST follow this unidirectional flow:
`Route -> Middleware -> FormRequest -> Policy -> Thin Controller -> Action/Service -> Eloquent Model -> API Resource`

### Layer 1: Entry & Guard (`routes/`, `app/Http/Middleware/`, `app/Http/Requests/`)
- Group API routes under version prefixes (`/api/v1/...`) with `auth:sanctum` and `throttle`.
- Prefer `Route::apiResource()` for standard REST CRUD and invokable Single Action Controllers for domain actions (e.g., `CancelOrderController`).
- Use Route Model Binding with UUIDs (`{order:uuid}`) on public-facing endpoints where appropriate.
- **ALWAYS** extract validation into dedicated `FormRequest` classes. Never call `$request->validate()` inside Controllers.
- **NEVER** use `$request->all()`. Pass only `$request->validated()` (or a typed DTO built from it).

### Layer 2: Presentation (`app/Http/Controllers/`, `app/Http/Resources/`)
- **Thin Controllers (< 20 lines per method):** Only authorize (Policy), delegate to an Action/Service, and return a `JsonResource` (or Inertia/Blade response) with the proper HTTP status code (`200`, `201`, `204`).
- **ZERO** direct Eloquent queries, business rules, or `try/catch` boilerplate inside Controllers.
- **NEVER** return raw Eloquent Models as JSON. Always transform output via `JsonResource` and guard relations with `$this->whenLoaded(...)`.

### Layer 3: Business Logic (`app/Actions/` or `app/Services/`, `app/Policies/`, `app/Events/`, `app/Jobs/`)
- Place complex business logic in focused single-purpose Action classes (`app/Actions/<Domain>/<VerbNoun>Action.php`) or cohesive Services (`app/Services/`).
- Actions/Services MUST NOT depend on `Illuminate\Http\Request` or return `JsonResponse`. Accept Models, primitives, validated arrays, or `readonly` DTOs.
- Use **Constructor Dependency Injection** (never `new SomeService()`). Create Contracts (Interfaces) ONLY for swappable external providers (Payment, SMS, Storage, AI) and bind them in `AppServiceProvider::register()`.
- Enforce record-level ownership & permissions strictly via **Policies** (`app/Policies/`) + `Gate::authorize()`.
- Offload slow/external work (emails, exports, webhooks) to `ShouldQueue` Jobs/Listeners with explicit `$tries`, `$backoff`, and idempotent handling.
- When dispatching Jobs/Events inside `DB::transaction()`, ALWAYS chain `->afterCommit()` (or implement `ShouldQueueAfterCommit`).

### Layer 4: Data Access (`app/Models/`, `database/migrations/`)
- All schema changes go through Migrations with explicit foreign keys (`foreignId()->constrained()`) and indexes on filtered/joined columns. Never edit already-deployed migrations.
- Define explicit `$fillable` whitelists on all Models (never `$guarded = []`).
- Prevent N+1 queries: always use Eager Loading (`->with([...])`), `->paginate()` on list endpoints (never `Model::all()` on unbounded tables), and enable `Model::shouldBeStrict(! app()->isProduction())` in `AppServiceProvider::boot()`.
- Wrap multi-table write operations in `DB::transaction()`, using `->lockForUpdate()` for inventory/balance mutations to prevent race conditions.

## 3. Security, Configuration & Error Handling
- **NEVER** call `env()` outside `config/*.php`. Always read via `config(...)`.
- Throw meaningful Domain Exceptions from Actions/Services and map them centrally to consistent JSON responses in `bootstrap/app.php`.
- Never log secrets, passwords, tokens, or sensitive PII.
- Never interpolate user input into raw SQL (`DB::raw`); always use query bindings.

## 4. Mandatory Verification Before Completion
- Every new endpoint or bug fix MUST include deterministic **Feature Tests** (`tests/Feature/...`) using `RefreshDatabase` and Model Factories covering:
  - Happy path (HTTP status, JSON structure, DB assertions)
  - Unauthenticated (`401`) & Unauthorized/IDOR (`403`)
  - Validation failure (`422`)
- Run `php artisan test` and verify 100% pass before reporting done.
```

---

## Mẹo Tùy Biến Nhanh Theo Loại Dự Án

- **Nếu làm Fullstack với Inertia.js (React / Vue):** Đổi phần `JsonResource` ở Tầng 2 thành `Inertia::render('Orders/Index', ['orders' => OrderResource::collection($orders)])` — toàn bộ Tầng 1, 3, 4 giữ nguyên 100%!
- **Nếu làm dự án nhỏ (MVP 1–2 tuần):** Có thể dùng `app/Services/` cho gọn thay vì tách nhỏ từng Action, nhưng **tuyệt đối giữ nguyên** luật: `FormRequest` + `Policy` + `API Resource` + `Feature Test` + `Model::shouldBeStrict()`.
