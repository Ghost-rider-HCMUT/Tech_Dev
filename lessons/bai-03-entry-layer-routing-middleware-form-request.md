# BÀI 3: Tầng Entry & Guard — Routing, Middleware & Form Request Validation

- **Tài liệu gốc:** [Routing](https://laravel.com/docs/routing) | [Middleware](https://laravel.com/docs/middleware) | [Validation (Form Requests)](https://laravel.com/docs/validation#form-request-validation)
- **Tầng kiến trúc:** **Tầng 1 — Entry / Guard Layer**
- **Mục tiêu cho người Vibe-Code:** Biến tầng ngoài cùng thành "cổng an ninh sân bay" — đảm bảo mọi dữ liệu lọt vào Controller đều đã xác thực (Authenticated), không bị spam (Rate Limited) và sạch 100% (Validated).

---

## 1. Triết lý "Cổng an ninh" của Tầng Entry / Guard

Trong kiến trúc N-Layer doanh nghiệp, **Controller và Service tuyệt đối không nên tự kiểm tra `if (!$request->email)` hay tự kiểm tra token đăng nhập**. Mọi công việc chặn cửa phải hoàn tất ở Tầng 1 trước khi request bước vào Controller:

![Sơ đồ chuỗi xử lý Tầng Entry: Route, Middleware Stack, Route Model Binding và Form Request](./assets/bai03-entry-guard-pipeline.svg)

---

## 2. Routing: Bản đồ URL sạch sẽ & Chuẩn RESTful

Thay vì viết hàng trăm dòng route rời rạc, chuẩn doanh nghiệp luôn gom nhóm route theo **version API**, **prefix**, **middleware** và **name**:

```php
// routes/api.php — Chuẩn RESTful Enterprise
use App\Http\Controllers\Api\V1\OrderController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')
    ->middleware(['auth:sanctum', 'throttle:api'])
    ->group(function () {
        // 1 dòng tự sinh đủ 5 endpoint API chuẩn (index, store, show, update, destroy)
        Route::apiResource('orders', OrderController::class);

        // Route nghiệp vụ đặc thù -> dùng Single Action Controller (invokable)
        Route::post('orders/{order}/cancel', CancelOrderController::class)
            ->name('orders.cancel');
    });
```

### Route Model Binding — Báu vật giảm 80% code lặp
Khi khai báo `/orders/{order}` và type-hint `Order $order` trong Controller:
- Laravel tự chạy `Order::findOrFail($id)` ngầm.
- Nếu không tìm thấy → tự trả `404 Not Found` ngay trước khi vào Controller.
- Mẹo bảo mật: Với hệ thống doanh nghiệp, nên ràng buộc theo UUID (`{order:uuid}`) thay vì ID tự tăng (`1, 2, 3`) để tránh bị đoán số lượng đơn hàng (ID Enumeration).

---

## 3. Middleware: Các lớp lọc dùng chung (Cross-Cutting Concerns)

Middleware chỉ nên làm những việc **áp dụng chung cho nhiều route**, ví dụ:
- `auth:sanctum` — Kiểm tra Bearer Token hợp lệ.
- `throttle:60,1` — Giới hạn 60 request/phút chống brute-force / DDoS nhẹ.
- `EnsureUserHasRole:admin` — Chặn theo vai trò tổng quát.
- `ForceJsonResponse` — Ép mọi API luôn trả về `application/json` (tránh trả nhầm trang HTML lỗi).

> **Quy tắc tách ranh giới:** Quyền **chung theo vai trò** (chỉ Admin mới vào `/admin/*`) → đặt ở **Middleware**. Quyền **gắn với từng bản ghi cụ thể** (User A chỉ được sửa Đơn hàng của chính User A) → đặt ở **Policy** (học kỹ ở Bài 4).

---

## 4. Form Request Validation: Vũ khí tối thượng diệt Controller bẩn

Lỗi phổ biến nhất của AI là nhét 30 dòng `$request->validate([...])` thẳng vào Controller. Chuẩn doanh nghiệp **luôn tách ra class Form Request riêng** (`php artisan make:request StoreOrderRequest`):

```php
// app/Http/Requests/StoreOrderRequest.php
class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Có thể ủy quyền sang Policy ngay tại đây
        return $this->user()->can('create', Order::class);
    }

    public function rules(): array
    {
        return [
            'shipping_address' => ['required', 'string', 'max:255'],
            'items'            => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }
}
```

**Lợi ích cực lớn khi dùng Form Request:**
1. **Fail-fast:** Input sai → Laravel tự ngắt và trả JSON `422` chuẩn format lỗi từng trường, không bao giờ lọt vào Service/DB.
2. **Bảo mật tự động:** Khi Controller chỉ truyền `$request->validated()` xuống Service, hacker có cố nhét thêm trường `"is_admin": true` hay `"total_price": 0` vào JSON cũng bị loại sạch!
3. **Tự động tài liệu hóa:** Nhìn thư mục `app/Http/Requests/` là biết toàn bộ hợp đồng dữ liệu đầu vào (Input Contract) của hệ thống.

---

## 5. Mẫu Prompt Vibe-Code chuẩn cho Bài 3

```text
Tạo endpoint POST /api/v1/orders và POST /api/v1/orders/{order:uuid}/cancel:
- Định tuyến trong routes/api.php nhóm v1 có middleware auth:sanctum và throttle:api.
- Tạo StoreOrderRequest kế thừa FormRequest để validate items[] (product_id exists, quantity 1..99) và shipping_address.
- CẤM gọi $request->all() hay $request->validate() trong Controller; chỉ truyền $request->validated() xuống Service.
```

---

## 6. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Trong Controller, AI viết <code>Order::create($request->all());</code>. Lỗ hổng bảo mật gì có thể xảy ra?</summary>

Đây là lỗ hổng **Mass Assignment**! Nếu bảng `orders` có cột `status` hoặc `user_id` nằm trong `$fillable`, hacker có thể gửi thêm `"status": "paid"` trong JSON body để tự thanh toán đơn hàng miễn phí. **Bắt buộc** chỉ dùng `$request->validated()` từ FormRequest và gán rõ `user_id` từ `$request->user()->id`.

</details>

<details>
<summary>Tình huống 2: Nên dùng <code>Route::resource</code> hay <code>Route::apiResource</code> cho dự án Backend REST API?</summary>

Dùng **`Route::apiResource`**! Vì `Route::resource` tạo thừa 2 route `create` và `edit` (vốn chỉ dùng để trả về HTML form của ứng dụng Blade truyền thống).

</details>

---

## 7. Checklist hoàn thành Bài 3

- [ ] Biết cách tổ chức `routes/api.php` theo version (`v1`), nhóm middleware và `apiResource`.
- [ ] Hiểu Route Model Binding và lợi ích bảo mật khi bind bằng `uuid`.
- [ ] Phân biệt được việc nào đặt ở Middleware vs Policy vs FormRequest.
- [ ] Luôn yêu cầu AI tách Validation ra `FormRequest` và dùng `$request->validated()`.
