# Từ điển Thuật ngữ & Từ khóa Prompt Laravel N-Layer

Dùng ô lọc phía trên để tra cứu tức thì bất kỳ thuật ngữ nào bạn gặp trong code AI hoặc muốn gọi đúng tên trong prompt. Khi gọi **đúng từ khóa chuẩn Laravel**, chất lượng code AI sinh ra sẽ tăng vọt.

---

## Nhóm 1: Khung xương & Kiến trúc (Architecture Concepts)

| Thuật ngữ | Tầng N-Layer | Ý nghĩa dễ hiểu | Từ khóa dùng khi Prompt AI |
| :--- | :--- | :--- | :--- |
| **Request Lifecycle** | Toàn hệ thống | Vòng đời từ `public/index.php` → Middleware → Router → Controller → Response. | *"Trace request lifecycle"* |
| **`bootstrap/app.php`** | Bootstrap | File cấu hình trung tâm từ Laravel 11/12+ (thay `Kernel.php` & `Handler.php`). | *"Register in bootstrap/app.php (Laravel 12)"* |
| **Service Container (IoC)** | Core / DI | Bộ não quản lý phụ thuộc, tự khởi tạo và tiêm object vào constructor. | *"Use constructor dependency injection"* |
| **Auto-wiring** | Core / DI | Cơ chế Container tự đọc type-hint và khởi tạo các class cụ thể mà không cần bind tay. | *"Rely on container auto-wiring"* |
| **Service Provider** | Bootstrap | Nơi khởi động dịch vụ hệ thống (`register()` để bind, `boot()` để chạy cấu hình). | *"Bind in AppServiceProvider::register()"* |
| **Contract (Interface)** | Business / Core | Interface định nghĩa hợp đồng để dễ hoán đổi dịch vụ bên thứ 3 (Payment, SMS...). | *"Define Contract interface & bind implementation"* |
| **Facade** | Core / Utility | Cổng gọi ngắn dạng static (`Cache::`, `DB::`, `Mail::`) nhưng chạy qua Container và mock/fake được. | *"Use Laravel Facades with .fake() in tests"* |
| **DTO (Data Transfer Object)** | Business / Presentation | Class `readonly` chứa dữ liệu có kiểu rõ ràng truyền từ Controller xuống Service/Action. | *"Pass a readonly DTO instead of Request"* |
| **PHP Backed Enum** | Domain / Data | Kiểu liệt kê có giá trị cố định (`OrderStatus::Pending = 'pending'`) thay thế chuỗi magic string. | *"Use PHP backed Enum for status column"* |

---

## Nhóm 2: Tầng 1 — Entry & Guard (Routing, Middleware, Validation)

| Thuật ngữ | Tầng N-Layer | Ý nghĩa dễ hiểu | Từ khóa dùng khi Prompt AI |
| :--- | :--- | :--- | :--- |
| **Route Group** | Tầng 1 · Entry | Gom nhiều route chung prefix (`v1`), middleware (`auth:sanctum`), tên route. | *"Group under /api/v1 with auth:sanctum"* |
| **`Route::apiResource`** | Tầng 1 · Entry | Đăng ký nhanh 5 endpoint RESTful CRUD (bỏ thừa `create`/`edit` của HTML form). | *"Use Route::apiResource"* |
| **Route Model Binding** | Tầng 1 · Entry | Tự động lấy bản ghi Model từ tham số URL (`{order:uuid}`) và trả `404` nếu không thấy. | *"Use implicit route model binding by uuid"* |
| **Middleware** | Tầng 1 · Guard | Lớp lọc bọc quanh request/response (Auth, CORS, Throttle, Force JSON). | *"Attach middleware in bootstrap/app.php"* |
| **Rate Limiting (`throttle`)** | Tầng 1 · Guard | Giới hạn số request/phút theo IP hoặc User để chống spam & brute-force. | *"Add custom RateLimiter for login"* |
| **Laravel Sanctum** | Tầng 1 · Guard | Thư viện xác thực API Token & SPA Cookie chính chủ, nhẹ gọn của Laravel. | *"Protect API with auth:sanctum"* |
| **Form Request** | Tầng 1 · Guard | Class riêng (`app/Http/Requests/`) chịu trách nhiệm Validate + Authorize trước khi vào Controller. | *"Extract validation into StoreOrderRequest"* |
| **`$request->validated()`** | Tầng 1 · Guard | Chỉ lấy đúng các trường đã vượt qua luật validation — lá chắn chống Mass Assignment. | *"Only pass $request->validated()"* |
| **HTTP `422 Unprocessable`** | Tầng 1 · Guard | Mã lỗi chuẩn khi Form Request Validation thất bại. | *"Assert 422 validation errors"* |

---

## Nhóm 3: Tầng 2 & Tầng 3 — Presentation & Business Logic

| Thuật ngữ | Tầng N-Layer | Ý nghĩa dễ hiểu | Từ khóa dùng khi Prompt AI |
| :--- | :--- | :--- | :--- |
| **Thin Controller** | Tầng 2 · Presentation | Controller siêu mỏng (<20 dòng): chỉ điều phối Request → Policy → Action → Resource. | *"Keep Controller thin (<20 lines)"* |
| **Single Action Controller** | Tầng 2 · Presentation | Controller chỉ có 1 hàm `__invoke()` cho các hành động đặc thù (VD: `CancelOrderController`). | *"Create invokable Single Action Controller"* |
| **API Resource (`JsonResource`)** | Tầng 2 · Presentation | Lớp định dạng JSON đầu ra, che giấu cột nhạy cảm của DB. | *"Return OrderResource, never raw Model"* |
| **`whenLoaded()`** | Tầng 2 · Presentation | Chỉ xuất quan hệ JSON khi đã được Eager Load, tránh kích hoạt N+1 thụ động. | *"Use $this->whenLoaded() in Resource"* |
| **Service Class** | Tầng 3 · Business | Class gom nhiều nghiệp vụ của 1 domain (`app/Services/OrderService.php`). | *"Move business logic to OrderService"* |
| **Action Class** | Tầng 3 · Business | Class làm đúng 1 nghiệp vụ (`app/Actions/Orders/CreateOrderAction.php`) — siêu hợp AI. | *"Create single-purpose Action class"* |
| **Policy** | Tầng 3 · Security | Class phân quyền theo từng bản ghi (`view`, `update`, `delete`, `cancel`). | *"Enforce ownership via OrderPolicy"* |
| **Gate (`Gate::authorize`)** | Tầng 3 · Security | Cơ chế kiểm tra quyền, tự động ném `403 Forbidden` nếu không đủ quyền. | *"Authorize with Gate::authorize()"* |
| **Blade / Inertia.js** | Tầng 2 · Presentation | Blade (HTML server-side truyền thống) hoặc Inertia (nối Laravel thẳng với Vue/React không cần viết REST API rời). | *"Render via Inertia / Blade"* |
| **Domain Exception** | Tầng 3 · Business | Exception mang ngữ nghĩa nghiệp vụ (VD: `InsufficientStockException`) thay vì `Exception` chung chung. | *"Throw custom Domain Exception"* |

---

## Nhóm 4: Tầng 4 — Data Access (Eloquent & Database)

| Thuật ngữ | Tầng N-Layer | Ý nghĩa dễ hiểu | Từ khóa dùng khi Prompt AI |
| :--- | :--- | :--- | :--- |
| **Migration** | Tầng 4 · Data | File quản lý phiên bản cấu trúc bảng DB (`up()` / `down()`). | *"Create migration with foreignId & indexes"* |
| **Eloquent ORM** | Tầng 4 · Data | ORM kiểu Active Record: mỗi bảng DB tương ứng 1 class Model trong `app/Models/`. | *"Use Eloquent Model with typed casts()"* |
| **`$fillable` vs `$guarded`** | Tầng 4 · Data | Danh sách cột cho phép gán hàng loạt (luôn ưu tiên `$fillable` tường minh). | *"Define explicit $fillable whitelist"* |
| **Relationships** | Tầng 4 · Data | Khai báo quan hệ bảng (`hasMany`, `belongsTo`, `belongsToMany`, `hasOne`). | *"Define Eloquent relationships with return types"* |
| **N+1 Query Problem** | Tầng 4 · Performance | Lỗi chạy 1 query cha + N query con trong vòng lặp làm sập DB. | *"Eliminate N+1 queries"* |
| **Eager Loading (`with`)** | Tầng 4 · Performance | Tải trước quan hệ chỉ trong 1–2 câu SQL thay vì N+1. | *"Use eager loading ->with(['items.product'])"* |
| **`Model::shouldBeStrict()`** | Tầng 4 · Safety | Bật chế độ bắt sống N+1 Lazy Loading & lỗi gán sai cột ngay lúc dev/test. | *"Enable Model::shouldBeStrict() in non-prod"* |
| **Query Scope** | Tầng 4 · Data | Đóng gói điều kiện lọc hay dùng lại ngay trong Model (`Order::pending()->get()`). | *"Extract reusable filter to Query Scope"* |
| **Pagination (`paginate`)** | Tầng 4 · Performance | Phân trang kết quả danh sách — CẤM dùng `Model::all()` cho bảng lớn. | *"Always paginate list endpoints"* |
| **`DB::transaction()`** | Tầng 4 · Integrity | Đảm bảo ghi nhiều bảng cùng thành công hoặc cùng Rollback (ACID). | *"Wrap multi-table writes in DB::transaction"* |
| **`lockForUpdate()`** | Tầng 4 · Integrity | Khóa dòng DB chống Race Condition (bán âm kho, trừ tiền 2 lần). | *"Use lockForUpdate() inside transaction"* |
| **Factory & Seeder** | Tầng 4 · Testing | Sinh dữ liệu giả chuẩn xác để chạy test tự động và demo local. | *"Create Model Factory and Seeder"* |
| **Soft Deletes** | Tầng 4 · Data | Xóa mềm bằng cột `deleted_at` thay vì xóa vĩnh viễn mất dữ liệu đối soát. | *"Use SoftDeletes trait"* |

---

## Nhóm 5: Async, Vận hành, Bảo mật & Testing

| Thuật ngữ | Tầng N-Layer | Ý nghĩa dễ hiểu | Từ khóa dùng khi Prompt AI |
| :--- | :--- | :--- | :--- |
| **Event & Listener** | Tầng 3 · Async | Phát sự kiện sau nghiệp vụ để tách các hệ quả phụ (gửi mail, log, cộng điểm). | *"Dispatch OrderCreated event with Listeners"* |
| **Queue & Job (`ShouldQueue`)** | Tầng 3 · Async | Đẩy tác vụ nặng chạy ngầm qua Redis/DB Worker để HTTP trả về siêu nhanh. | *"Make Job implement ShouldQueue with backoff"* |
| **`afterCommit()`** | Tầng 3 · Async | Chỉ đẩy Job/Event ra Queue *sau khi* `DB::transaction()` đã COMMIT thành công. | *"Dispatch job with ->afterCommit()"* |
| **Idempotency** | Tầng 3 · Async | Chạy lại Job nhiều lần vẫn cho đúng 1 kết quả, không tạo trùng đơn/gửi trùng tiền. | *"Ensure Job handler is idempotent"* |
| **Laravel Horizon** | Vận hành | Dashboard giám sát & tự scale Redis Queue Workers chuẩn doanh nghiệp. | *"Configure Redis queues for Horizon"* |
| **Task Scheduler** | Vận hành | Quản lý toàn bộ cronjob trong `routes/console.php` với `withoutOverlapping()` & `onOneServer()`. | *"Schedule in routes/console.php with onOneServer"* |
| **Cache-Aside (`Cache::remember`)** | Hiệu năng | Đọc Redis trước, thiếu mới query DB, và luôn `Cache::forget()` khi ghi DB. | *"Cache with Cache::remember and invalidate on write"* |
| **`config()` vs `env()`** | Bảo mật / Config | Luôn đọc cấu hình bằng `config()` trong code app; `env()` chỉ dùng trong `config/*.php`. | *"Read via config(), never call env() in app/"* |
| **Artisan CLI** | Công cụ | Bộ lệnh dòng lệnh soi hệ thống (`route:list`, `model:show`, `tinker`, `test`). | *"Verify with php artisan route:list & test"* |
| **Feature Test (HTTP Test)** | Testing | Test giả lập request chạy xuyên suốt cả 4 tầng N-Layer tới DB thật. | *"Write Feature Test covering 201, 401, 403, 422"* |
| **`RefreshDatabase`** | Testing | Trait tự động làm sạch DB sau mỗi test case để test độc lập 100%. | *"Use RefreshDatabase trait"* |
| **Mass Assignment** | Bảo mật | Lỗ hổng hacker nhét thêm cột nhạy cảm (`is_admin`) vào payload tạo/sửa bản ghi. | *"Prevent mass assignment with $fillable + validated()"* |
| **Reverse Tracing** | Vibe-Code | Kỹ thuật đọc ngược luồng từ Route → Controller → Action → Model → Resource để soi code AI. | *"Explain request flow layer by layer"* |
| **`AGENTS.md` / `.cursorrules`** | Vibe-Code | File luật kiến trúc đặt ở root dự án để AI tự tuân thủ N-Layer ở mọi prompt. | *"Follow AGENTS.md N-Layer rules"* |
