# BÀI 2: Service Container (DI), Service Providers & Facades — Giải mã "Phép màu" của Laravel

- **Tài liệu gốc:** [Service Container](https://laravel.com/docs/container) | [Service Providers](https://laravel.com/docs/providers) | [Facades](https://laravel.com/docs/facades) | [Contracts](https://laravel.com/docs/contracts)
- **Tầng kiến trúc:** Xương sống kết nối toàn bộ các tầng N-Layer
- **Mục tiêu cho người Vibe-Code:** Hiểu tại sao trong code Laravel hầu như không thấy từ khóa `new OrderService()`, tại sao `Cache::get()` trông giống hàm static nhưng vẫn test được, và cách tách Interface khi cần đổi nhà cung cấp (VD: đổi cổng thanh toán VNPay ↔ Stripe).

---

## 1. Tại sao đọc code Laravel hay thấy "ảo ma"?

Người mới học (hoặc xem code AI gen) thường hoang mang bởi 2 thứ:
1. Controller chỉ khai báo `public function __construct(private OrderService $orderService)` mà **không ai gọi `new OrderController(new OrderService(...))` ở đâu cả** — vậy object ở đâu chui ra?
2. Khắp nơi thấy `Auth::user()`, `DB::transaction(...)`, `Cache::remember(...)` gọi bằng dấu `::` như hàm tĩnh (Static), trong khi sách Clean Architecture lại hay bảo "tránh Static"!

Câu trả lời nằm ở **Service Container** — "bộ não quản lý phụ thuộc" đứng sau toàn bộ Laravel.

---

## 2. Sơ đồ Cơ chế Service Container, Auto-wiring DI & Facades

![Sơ đồ cơ chế Service Container Dependency Injection, Binding và Facades trong Laravel](./assets/bai02-service-container-di.svg)

### 2.1. Dependency Injection (DI) & Zero-Configuration Resolution (Auto-wiring)
Trong Laravel, **Service Container** giống như một "nhà kho thông minh":
- Khi Controller khai báo cần `OrderService` trong `__construct(...)`, Container dùng Reflection tự soi xem `OrderService` cần thêm class nào (VD: `InventoryService`, `LoggerInterface`).
- Container **tự khởi tạo đệ quy** toàn bộ cây phụ thuộc rồi "bơm" (inject) sẵn vào Controller.
- Bạn **không cần cấu hình gì** cho các class cụ thể (concrete classes) — Laravel tự động giải quyết 100%!

```php
// Controller chuẩn N-Layer — KHÔNG dùng `new OrderService()`
class OrderController extends Controller
{
    public function __construct(
        private readonly OrderService $orderService
    ) {}

    public function store(StoreOrderRequest $request): OrderResource
    {
        $order = $this->orderService->createOrder($request->user(), $request->validated());
        return new OrderResource($order);
    }
}
```

### 2.2. Khi nào cần `AppServiceProvider` + Interface Binding (Contracts)?
Chỉ khi bạn muốn **lập trình theo Interface** (Dependency Inversion — chữ **D** trong SOLID) để dễ thay thế triển khai thật bằng bản khác hoặc bản giả lập khi test. Ví dụ: Cổng thanh toán (`PaymentGatewayInterface` → `VnPayGateway` hoặc `StripeGateway`).

**Cơ chế hoạt động rõ ràng (bạn code ở đâu & chạy lúc nào?):**
1. **Bạn viết code ở đây:** Mở file `app/Providers/AppServiceProvider.php`, viết câu lệnh `$this->app->bind(...)` vào bên trong hàm `register()`.
2. **Laravel tự chạy lúc khởi động (boot):** Mỗi lần ứng dụng Laravel khởi động (trước khi xử lý bất kỳ HTTP Request hay lệnh Artisan nào), framework tự động gọi `register()` của tất cả Service Providers để **đổ sẵn bảng ánh xạ** này vào kho `Service Container`.
3. **Lúc Request thật đi vào:** Khi `OrderController` hoặc `CheckoutService` khai báo cần `PaymentGatewayInterface` trong `__construct()`, `Service Container` tra bảng đã đăng ký lúc khởi động và tự khởi tạo `VnPayGateway` thả vào!

```php
// app/Providers/AppServiceProvider.php
public function register(): void
{
    // Bạn viết luật ghép ở đây — Laravel tự chạy hàm này mỗi lần app start!
    $this->app->bind(
        \App\Contracts\PaymentGatewayInterface::class,
        \App\Services\Payments\VnPayGateway::class
    );
}
```

- **`register()`**: Chỉ dùng để đăng ký binding vào Container (chưa gọi các service khác vì chúng có thể chưa khởi động xong).
- **`boot()`**: Chạy sau khi **tất cả** providers đã `register()` xong — nơi bạn đặt Event Listeners, Model Observers, `Model::preventLazyLoading()`, Gate/Policy...

### 2.3. Giải mã Facades — Static giả, Container thật!
Khi AI viết `Cache::remember('products', 600, ...)`, đó **không phải** hàm static cứng nhắc.
- `Cache` là một **Facade** — bản chất nó là một "lớp vỏ chuyển tiếp" gọi vào Service Container để lấy object Cache thật rồi gọi method `remember()`.
- Vì đi qua Container, khi chạy Test bạn vẫn có thể gọi `Cache::shouldReceive(...)`, `Mail::fake()`, `Queue::fake()`, `Http::fake()` cực kỳ gọn!

---

## 3. Quy tắc thực chiến cho người Vibe-Code (Tránh Over-Engineering)

| Tình huống | Nên dùng gì? | Lý do chuẩn Doanh nghiệp |
| :--- | :--- | :--- |
| Controller gọi `OrderService` / `CreateOrderAction` | **Constructor Injection** trực tiếp class cụ thể | Gọn, rõ phụ thuộc, AI dễ hiểu, không cần tạo Interface thừa thãi 1:1. |
| Tích hợp bên thứ 3 dễ thay đổi (Payment, SMS, Storage, AI LLM) | **Interface (Contract) + Bind trong `AppServiceProvider`** | Đổi nhà cung cấp chỉ sửa 1 dòng binding, không đụng vào Business Logic. |
| Dùng tiện ích lõi của Laravel (`DB`, `Cache`, `Log`, `Http`, `Mail`) | **Facades** (`DB::transaction`, `Log::info`, `Mail::fake`) | Idiomatic Laravel, ngắn gọn, có sẵn bộ `.fake()` cực mạnh khi viết Test. |
| Khởi tạo Service bên trong method bằng `new MyService()` | **CẤM!** | Phá vỡ DI, không thể mock/swap khi test, tạo sự phụ thuộc cứng (tight coupling). |

---

## 4. Mẫu Prompt Vibe-Code chuẩn cho Bài 2

```text
Tạo tính năng thanh toán đơn hàng theo kiến trúc N-Layer:
- Định nghĩa interface App\Contracts\PaymentGatewayInterface với method charge(Order $order): PaymentResultDTO.
- Tạo implementation App\Services\Payments\VnPayGateway và bind trong AppServiceProvider::register().
- Inject PaymentGatewayInterface qua constructor vào CheckoutService (KHÔNG dùng `new VnPayGateway()`).
```

---

## 5. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Bạn bảo AI tạo <code>UserService</code>, AI tự sinh luôn <code>UserServiceInterface</code> + <code>UserRepositoryInterface</code> + <code>EloquentUserRepository</code> dù hệ thống chỉ có 1 DB MySQL duy nhất. Bạn nên phản hồi sao?</summary>

Hãy yêu cầu AI **bỏ các Interface 1:1 không cần thiết** cho CRUD thông thường (tránh over-engineering). Trong Laravel thực chiến, chỉ tạo Interface khi thực sự có nhiều implementation có thể hoán đổi (ví dụ: cổng thanh toán, dịch vụ gửi SMS/Email, hoặc nhà cung cấp AI).

</details>

<details>
<summary>Tình huống 2: Trong <code>AppServiceProvider</code>, bạn nên đặt câu lệnh <code>Model::shouldBeStrict(! app()->isProduction());</code> vào <code>register()</code> hay <code>boot()</code>?</summary>

Đặt vào **`boot()`**! Vì `register()` chỉ dành riêng cho việc đăng ký binding vào Service Container; mọi logic cấu hình runtime liên quan đến Model, Events, Routes, Gates đều phải chạy trong `boot()` sau khi framework đã sẵn sàng.

</details>

---

## 6. Checklist hoàn thành Bài 2

- [ ] Hiểu cơ chế Auto-wiring của Service Container (vì sao không cần `new` trong Controller).
- [ ] Phân biệt được mục đích của `register()` vs `boot()` trong `AppServiceProvider`.
- [ ] Hiểu Facade thực chất gọi qua Container nên vẫn dùng được `Mail::fake()`, `Queue::fake()`, `Http::fake()`.
- [ ] Biết rõ khi nào **nên** và khi nào **không nên** tạo Interface (Contract) để tránh code rườm rà.
