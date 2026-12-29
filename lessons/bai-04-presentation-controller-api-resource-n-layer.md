# BÀI 4: Kiến trúc N-Layer Thực chiến — Thin Controller, Service/Action, Policy & API Resource

- **Tài liệu gốc:** [Controllers](https://laravel.com/docs/controllers) | [Authorization (Policies)](https://laravel.com/docs/authorization#creating-policies) | [Eloquent API Resources](https://laravel.com/docs/eloquent-resources)
- **Tầng kiến trúc:** **Tầng 2 (Presentation) & Tầng 3 (Business Logic)**
- **Mục tiêu cho người Vibe-Code:** Đây là **bài học quan trọng nhất của toàn bộ lộ trình**. Bạn sẽ nắm trọn công thức biến một Controller 200 dòng hỗn loạn (Fat Controller) thành kiến trúc N-Layer sắc nét, dễ mở rộng và cực kỳ thân thiện với AI.

---

## 1. Căn bệnh "Fat Controller" khi Vibe-Code không có luật

Nếu bạn chỉ prompt AI: *"Viết API đặt hàng cho tôi"*, 90% AI sẽ nhồi tất cả mọi thứ vào 1 hàm `OrderController::store()` dài 150 dòng: kiểm tra quyền, validate, trừ tồn kho, tính mã giảm giá, tạo đơn, gửi mail, trả mảng JSON tự chế...

Hậu quả sau 2 tuần vibe code:
- Muốn gọi lại logic "Tạo đơn hàng" từ **CLI Artisan Command** hoặc **Webhook đối tác** → không tái sử dụng được vì logic bị dính chặt vào HTTP `$request`.
- Sửa 1 dòng tính thuế làm vỡ luôn luồng gửi email.
- AI đọc file 500 dòng rất hay quên ngữ cảnh và sinh bug dây chuyền.

![So sánh Fat Controller Anti-Pattern và Kiến trúc 4 tầng N-Layer chuẩn doanh nghiệp trong Laravel](./assets/bai04-n-layer-architecture.svg)

---

## 2. Sự liên kết thực tế: 6 file móc nối với nhau từng dòng như thế nào?

Rất nhiều người mới học tách tầng xong vẫn thắc mắc: *"Tôi biết có 6 file `Route`, `FormRequest`, `Controller`, `Policy`, `Action`, `Resource` rồi — nhưng **chúng móc vào nhau bằng cách nào?** Sao không thấy chỗ nào khởi tạo `StoreOrderRequest` hay đăng ký `OrderPolicy`?"*

Hãy lần theo đúng **1 cú bấm "Đặt mua bàn phím 890k"** (`POST /api/v1/orders`) để thấy rõ từng sợi dây móc nối và dữ liệu truyền tay từ file này sang file kia:

| Điểm móc | Từ file → Sang file | Móc bằng cơ chế nào? | Dữ liệu truyền tay |
| :--- | :--- | :--- | :--- |
| **Móc #1** | `routes/api.php` → `OrderController@store` | Khai báo cặp `[OrderController::class, 'store']` trong Route | `Request` đã qua Middleware `auth:sanctum` (có sẵn `$request->user()`) |
| **Móc #2** | `OrderController@store` ↔ `StoreOrderRequest` | **Type-hint tham số:** viết `store(StoreOrderRequest $request)` là Laravel tự chạy `rules()` trước khi mở thân hàm! | Mảng sạch `$request->validated()` (đã loại sạch trường rác) |
| **Móc #3** | `OrderController` ↔ `CreateOrderAction` | **Constructor DI (Auto-wiring):** khai báo trong `__construct(...)`, Service Container tự `new` và thả sẵn vào | Object `$this->createOrderAction` sẵn sàng gọi |
| **Móc #4** | `OrderController` ↔ `OrderPolicy` | **Auto-Discovery theo tên:** gọi `Gate::authorize('create', Order::class)` là Laravel tự tìm `OrderPolicy::create()` | Cho phép đi tiếp hoặc chặn ngay bằng HTTP `403 Forbidden` |
| **Móc #5** | `OrderController` → `CreateOrderAction` → `Order Model` | Gọi hàm thuần `execute($user, $validated)` — **không truyền HTTP Request!** Action lưu DB qua Eloquent Model `Order` | Trả về bản ghi `$order` vừa tạo trong `DB::transaction` |
| **Móc #6** | `OrderController` → `OrderResource` → Client | Bọc `new OrderResource($order)` → Laravel tự gọi `toArray()` lọc bỏ cột nội bộ | JSON chuẩn hóa + HTTP `201 Created` trả về điện thoại |

### Đọc 1 mạch chuỗi móc nối bằng code thật (từ Móc #1 đến Móc #6)

```php
// 🔗 MÓC #1: routes/api.php — Bản đồ URL nối thẳng vào Controller::store
Route::middleware('auth:sanctum')
    ->post('/v1/orders', [OrderController::class, 'store']);

// 🔗 MÓC #2: app/Http/Requests/StoreOrderRequest.php — Tự chạy trước khi vào store()
class StoreOrderRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'shipping_address'   => ['required', 'string', 'max:255'],
            'items'              => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity'   => ['required', 'integer', 'min:1'],
        ];
    }
}

// 🔗 MÓC #3, #4, #5, #6: app/Http/Controllers/Api/V1/OrderController.php
class OrderController extends Controller
{
    // 🔗 MÓC #3: Service Container tự khởi tạo CreateOrderAction và bơm vào đây!
    public function __construct(
        private readonly CreateOrderAction $createOrderAction
    ) {}

    // 🔗 MÓC #2: Nhờ type-hint StoreOrderRequest, dữ liệu sai sẽ bị trả 422 ngay tại cửa!
    public function store(StoreOrderRequest $request): JsonResponse
    {
        // 🔗 MÓC #4: Laravel tự tìm OrderPolicy::create($user) nhờ quy ước tên Order -> OrderPolicy
        Gate::authorize('create', Order::class);

        // 🔗 MÓC #5: Truyền dữ liệu thuần (KHÔNG truyền $request) xuống tầng Business Logic
        $order = $this->createOrderAction->execute(
            user: $request->user(),
            validated: $request->validated()
        );

        // 🔗 MÓC #6: Bọc kết quả vào API Resource để khóa định dạng JSON trả ra Client
        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }
}
```

> **3 "phép màu ngầm" của Laravel cần nhớ để đọc code không bao giờ bị lạc:**
> 1. **Type-hint FormRequest là tự Validate:** Bạn không bao giờ gọi `new StoreOrderRequest()` — chỉ cần đặt nó làm tham số hàm Controller.
> 2. **Type-hint trong `__construct` là tự Inject (Auto-wiring):** Service Container tự đọc kiểu dữ liệu và lắp sẵn Action/Service vào Controller.
> 3. **Quy ước đặt tên tự khớp (Auto-Discovery):** Model tên `Order` → Laravel tự biết bảng DB tên `orders` và Policy bảo vệ tên `OrderPolicy` (trong `app/Policies/OrderPolicy.php`).

---

## 3. Giải phẫu từng mảnh ghép trong Tầng 2 & Tầng 3

### 3.1. Thin Controller (Tầng 2 — Nhạc trưởng mỏng dưới 20 dòng)
Controller chuẩn doanh nghiệp **chỉ làm đúng 3 việc**:
1. Nhận input đã sạch (từ `FormRequest` và Route Model Binding).
2. Kiểm tra quyền (nếu chưa kiểm trong FormRequest) qua **Policy**.
3. Gọi **Service / Action**, rồi bọc kết quả vào **API Resource** trả về cùng đúng HTTP Status Code (`200`, `201`, `204`).

- **Kiểu thiết kế lỏ (Fat Controller):** Nhồi luôn `validate()`, `DB::transaction()`, tính mã giảm giá, trừ tồn kho và `Mail::send()` vào thẳng hàm `store()` dài 150 dòng. Khi cần tạo đơn từ CLI hoặc Webhook đối tác thì không gọi lại được, còn sửa 1 dòng tính thuế rất dễ làm vỡ luồng khác.
- **Cái hay khi làm chuẩn:** Đọc file Controller mất đúng 3 giây là thấy toàn bộ khung xương API; mọi thay đổi về nghiệp vụ chỉ diễn ra ở tầng dưới mà không làm phình hay xáo trộn tầng HTTP.

```php
// app/Http/Controllers/Api/V1/OrderController.php — Mỏng, sạch, đọc 3 giây hiểu ngay!
class OrderController extends Controller
{
    public function __construct(
        private readonly CreateOrderAction $createOrderAction
    ) {}

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $order = $this->createOrderAction->execute(
            user: $request->user(),
            data: CreateOrderData::fromArray($request->validated())
        );

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Order $order): OrderResource
    {
        Gate::authorize('view', $order);

        return new OrderResource($order->load(['items.product', 'customer']));
    }
}
```

### 3.2. Service vs Action Class (Tầng 3 — Trái tim Business Logic)
Laravel Docs không ép sẵn tên thư mục cho tầng nghiệp vụ — đó là lý do cộng đồng Enterprise Laravel chuẩn hóa 2 phong cách rất sạch:
- **`app/Services/OrderService.php`:** Gom nhiều hành vi liên quan đến 1 domain (VD: `createOrder()`, `cancelOrder()`, `refundOrder()`). Phù hợp hệ thống vừa và nhỏ, rất trực quan cho người quen mô hình N-Layer truyền thống (Spring Boot / .NET).
- **`app/Actions/Orders/CreateOrderAction.php`:** Mỗi class chỉ làm **đúng 1 nghiệp vụ duy nhất** với 1 hàm `execute(...)`. Cực hợp với Vibe-Coding vì mỗi file chỉ 40–80 dòng — AI đọc toàn bộ file trong 1 nhịp mà không bao giờ bị loãng context!

> **Quy tắc vàng Tầng Business:** Service/Action nhận dữ liệu thuần (Model, array đã validate, hoặc DTO `readonly class`), **tuyệt đối KHÔNG nhận `Illuminate\Http\Request`** và **KHÔNG trả về `JsonResponse`**. Nhờ vậy nó chạy được ở cả Web, API, Queue Job và CLI!
>
> - **Kiểu thiết kế lỏ:** Tạo class `OrderService` nhưng vẫn truyền thẳng `Request $request` vào hàm `createOrder(Request $request)` rồi tự trả `response()->json(...)` bên trong — thực chất chỉ là "bưng Fat Controller sang file khác", vẫn không tái sử dụng được ở Queue hay Artisan Command.
> - **Cái hay khi làm chuẩn:** Action chỉ nhận dữ liệu thuần và trả về Model `Order`, nên viết Unit Test siêu nhanh (không cần dựng HTTP giả) và gọi lại y nguyên từ API, Queue Job, Cron hay CLI.

### 3.3. Policy (Phân quyền theo tài nguyên — Authorization)
Tách toàn bộ quy tắc "ai được làm gì trên đối tượng nào" ra `app/Policies/OrderPolicy.php`:

- **Kiểu thiết kế lỏ:** Quên kiểm tra quyền ở endpoint `GET /api/v1/orders/{order}` (lỗi bảo mật **IDOR**: khách A đổi ID trên URL là xem trộm đơn của khách B), hoặc viết rải rác `if ($order->user_id !== auth()->id()) abort(403);` lặp lại ở 10 chỗ khác nhau.
- **Cái hay khi làm chuẩn:** Gom toàn bộ luật phân quyền của `Order` vào 1 file duy nhất (`OrderPolicy`); sau này thêm vai trò *Nhân viên CSKH được xem đơn nhưng không được hủy* chỉ cần sửa đúng 1 dòng trong Policy là áp dụng đồng bộ khắp hệ thống.

```php
// app/Policies/OrderPolicy.php
class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $user->id === $order->user_id || $user->isAdmin();
    }

    public function cancel(User $user, Order $order): bool
    {
        return $user->id === $order->user_id && $order->status === OrderStatus::Pending;
    }
}
```

### 3.4. API Resource (Tầng Presentation — Lá chắn dữ liệu đầu ra)
**Tuyệt đối không `return response()->json($user)` trực tiếp!** Vì khi DB thêm cột nhạy cảm (`password_hash`, `internal_notes`, `cost_price`), API sẽ vô tình lộ hết ra ngoài. Luôn bọc qua `JsonResource`:

- **Kiểu thiết kế lỏ:** Trả thẳng `return $order;` hoặc `response()->json($order->toArray())`. Hậu quả: đổi tên 1 cột trong DB là app Mobile/Frontend gãy ngay lập tức, đồng thời vô tình phơi bày giá vốn, ghi chú nội bộ hay kích hoạt N+1 khi gọi quan hệ bừa bãi.
- **Cái hay khi làm chuẩn:** `OrderResource` đóng vai trò **hợp đồng JSON cố định** giữa Backend và Frontend — bên trong DB muốn đổi tên cột hay tách bảng thoải mái, chỉ cần ánh xạ lại trong `toArray()` là Client không hề bị ảnh hưởng.

```php
// app/Http/Resources/OrderResource.php
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->uuid,
            'status'     => $this->status->value,
            'total'      => $this->total_amount,
            // Chỉ trả quan hệ khi đã được eager-load -> chống N+1 thụ động!
            'items'      => OrderItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
```

---

## 4. Mẫu Prompt Vibe-Code chuẩn cho Bài 4

```text
Refactor hoặc tạo mới chức năng Hủy đơn hàng theo kiến trúc N-Layer:
1. Policy: thêm method cancel(User $user, Order $order) trong OrderPolicy (chỉ chủ đơn & trạng thái Pending).
2. Action: tạo App\Actions\Orders\CancelOrderAction::execute(Order $order, string $reason): Order (bọc DB::transaction, hoàn tồn kho, cập nhật status, bắn OrderCancelledEvent).
3. Controller: tạo Single Action Controller CancelOrderController chỉ gọi Gate::authorize, gọi Action và trả OrderResource.
Cấm nhét query DB hoặc logic hoàn kho vào Controller.
```

---

## 5. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Tại sao trong <code>OrderResource</code> nên dùng <code>$this->whenLoaded('items')</code> thay vì gọi thẳng <code>$this->items</code>?</summary>

Nếu gọi thẳng `$this->items`, mỗi khi bạn trả danh sách 50 đơn hàng mà quên gọi `->with('items')`, Resource sẽ âm thầm kích hoạt 50 câu SQL phụ (lỗi N+1). Dùng `whenLoaded('items')` đảm bảo trường `items` chỉ xuất hiện khi Controller/Service đã chủ động eager-load trước!

</details>

<details>
<summary>Tình huống 2: Nên chọn <code>Services</code> hay <code>Actions</code> khi bắt đầu dự án mới với AI?</summary>

Cả hai đều đạt chuẩn doanh nghiệp! Tuy nhiên khi **vibe code với AI**, mô hình **Actions** (`app/Actions/<Domain>/<VerbNoun>Action.php`) thường nhỉnh hơn một bậc vì mỗi file rất nhỏ, độc lập, ít conflict khi AI sửa code và cực dễ viết unit/feature test riêng cho từng nghiệp vụ.

</details>

---

## 6. Checklist hoàn thành Bài 4

- [ ] Nắm chắc 3 nhiệm vụ duy nhất của một Thin Controller.
- [ ] Hiểu nguyên tắc vàng: Service/Action không phụ thuộc vào HTTP `Request` hay `JsonResponse`.
- [ ] Biết cách dùng `Policy` cho phân quyền bản ghi và `API Resource` + `whenLoaded()` để khóa hợp đồng JSON đầu ra.
- [ ] Tự tin phát hiện và yêu cầu AI refactor ngay khi thấy Controller vượt quá ~25 dòng logic.
