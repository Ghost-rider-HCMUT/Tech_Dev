# BÀI 1: Bản đồ Thư mục Laravel 11/12+ & Request Lifecycle (Đường đi của 1 Request)

- **Tài liệu gốc:** [Directory Structure](https://laravel.com/docs/structure) | [Request Lifecycle](https://laravel.com/docs/lifecycle)
- **Tầng kiến trúc:** Toàn hệ thống (Bootstrap → Kernel → Router → Response)
- **Mục tiêu cho người Vibe-Code:** Nhìn vào bất kỳ repo Laravel nào là biết ngay file nào nằm ở đâu, hiểu 1 HTTP request chảy qua các chốt chặn nào, và nhận ra ngay khi AI đang sinh nhầm code theo chuẩn Laravel cũ (10 trở xuống).

---

## 1. Tại sao người Vibe-Code phải học bài này đầu tiên?

Khi bạn dùng AI để code Laravel mà không nắm **Request Lifecycle** và **Directory Structure**, 3 vấn đề sau sẽ xảy ra ngay lập tức:

1. **Không biết lỗi đang chết ở chốt nào:** API trả về `419`, `403`, `422`, hay `500` — mỗi mã lỗi đều chết ở một chốt khác nhau trên đường đi. Hiểu vòng đời giúp bạn khoanh đúng file lỗi chỉ trong 10 giây rồi mới đưa cho AI sửa.
2. **AI sinh lẫn lộn chuẩn Laravel 10 và Laravel 11/12+:** Từ Laravel 11 trở đi, cấu trúc thư mục được tinh gọn cực mạnh (`app/Http/Kernel.php` và `app/Exceptions/Handler.php` đã biến mất, gom hết về `bootstrap/app.php`). Nếu bạn không biết điều này, AI rất dễ tạo file thừa hoặc cấu hình sai chỗ.
3. **Mất kiểm soát khi dự án phình to:** Biết rõ vai trò từng thư mục giúp bạn quy ước N-Layer sạch sẽ ngay từ ngày đầu.

---

## 2. Bản đồ Thư mục Chuẩn Laravel 11/12+ (Và vùng N-Layer mở rộng)

| Thư mục / File | Vai trò cốt lõi | Ghi chú Vibe-Code (Chuẩn 11/12+) |
| :--- | :--- | :--- |
| `public/index.php` | **Cổng vào duy nhất (Front Controller)** — mọi request từ Nginx/Apache đều đổ vào đây. | Không bao giờ sửa tay logic nghiệp vụ ở đây. |
| `bootstrap/app.php` | **Trung tâm điều phối mới** — đăng ký Routing, Middleware, Exception Handling. | Thay thế hoàn toàn `Http/Kernel.php` & `Exceptions/Handler.php` của Laravel cũ. |
| `routes/` | Khai báo bản đồ URL (`web.php`, `api.php`, `console.php`). | Chỉ chứa định tuyến + middleware, **cấm viết Closure logic dài** trong route. |
| `app/Http/` | Chứa `Controllers/`, `Middleware/`, `Requests/` (FormRequest), `Resources/` (JSON Format). | Thuộc **Tầng Entry & Presentation**. |
| `app/Services/` *(hoặc `app/Actions/`)* | **Tầng Business Logic (N-Layer mở rộng)** — bạn tự tạo và ép AI dùng. | Chứa nghiệp vụ thực sự, giúp Controller mỏng dưới 20 dòng. |
| `app/Policies/` | Quy tắc phân quyền truy cập tài nguyên (Authorization). | Tách quyền khỏi Controller/Service. |
| `app/Models/` | Các lớp Eloquent Model đại diện bảng DB, quan hệ, casts, scopes. | Thuộc **Tầng Data Access**. |
| `database/` | `migrations/` (phiên bản bảng), `factories/` (dữ liệu test), `seeders/`. | Luôn thay đổi cấu trúc bảng qua Migration, không sửa tay DB. |
| `config/` | Toàn bộ cấu hình hệ thống (đọc từ `.env`). | Code ứng dụng **chỉ gọi `config()`**, cấm gọi thẳng `env()`. |
| `storage/logs/` | Nơi ghi toàn bộ lỗi (`laravel.log`). | Mỏ vàng để copy stack trace ném cho AI debug. |
| `tests/Feature/` | Bộ test giả lập HTTP Request chạy tự động. | Lưới an toàn quan trọng nhất khi vibe code. |

---

## 3. Giải phẫu Request Lifecycle từ A–Z

Hãy theo dõi hành trình 6 chặng của một HTTP Request khi người dùng bấm nút gọi API `POST /api/orders`:

![Sơ đồ vòng đời Request Lifecycle từ public/index.php đến HTTP Response](./assets/bai01-request-lifecycle.svg)

1. **Chặng 1 — Entry Point (`public/index.php`):** Web server chuyển request vào `index.php`. File này nạp Composer Autoloader (`vendor/autoload.php`) và lấy instance ứng dụng Laravel từ `bootstrap/app.php`.
2. **Chặng 2 — Bootstrap & Service Providers:** Laravel khởi động các **Service Providers** (chạy `register()` rồi `boot()`). Đây là lúc toàn bộ hệ thống Database, Queue, Validation, Auth, Routing được bật sẵn sàng.
3. **Chặng 3 — Global & Route Middleware (Lớp hành tây):** Request xuyên qua từng lớp Middleware giống như đi vào các lớp vỏ củ hành: CORS → TrustProxies → TrimStrings → Throttle (chống spam) → `auth:sanctum` (xác thực người dùng). Nếu sai token ở đây, Middleware trả `401 Unauthorized` ngay lập tức, không cho chạm tới Controller.
4. **Chặng 4 — Router Dispatch & Model Binding:** Router khớp URL `/api/orders/{order}` với đúng Controller method, đồng thời tự động tìm bản ghi `{order}` trong DB (Route Model Binding) và chạy **Form Request Validation** (nếu sai dữ liệu → trả `422 Unprocessable Entity`).
5. **Chặng 5 — Controller → Service/Action → Model:** Controller mỏng gọi tầng Business (`CreateOrderAction` / `OrderService`), tầng này thao tác với Eloquent Model và trả kết quả qua `OrderResource`.
6. **Chặng 6 — Response & Terminate:** Response đi ngược ra qua các lớp Middleware (thêm header bảo mật, nén response), trả JSON về cho Client, sau đó chạy các tác vụ hậu kỳ (`terminable middleware`) rồi kết thúc.

> **Mẹo khoanh vùng lỗi siêu tốc cho người Vibe-Code:**
> - Lỗi `404` → kiểm tra `routes/` hoặc Route Model Binding.
> - Lỗi `401` / `403` → kiểm tra **Middleware Auth** hoặc **Policy**.
> - Lỗi `422` → kiểm tra **Form Request Validation**.
> - Lỗi `500` → mở ngay `storage/logs/laravel.log`, lấy đúng dòng lỗi đầu tiên + stack trace gửi AI.

---

## 4. Điểm khác biệt sống còn: Laravel 10 vs Laravel 11/12+

Khi vibe code, luôn kiểm tra xem AI có đang viết theo cấu trúc mới trong `bootstrap/app.php` hay không:

```php
// bootstrap/app.php — Chuẩn Laravel 11/12+ (Tinh gọn, tập trung)
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Đăng ký alias hoặc global middleware ngay tại đây
        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureUserHasRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Chuẩn hóa JSON lỗi API tập trung tại đây
    })->create();
```

---

## 5. Mẫu Prompt Vibe-Code chuẩn cho Bài 1

```text
Dự án dùng Laravel 12 (cấu trúc tinh gọn bootstrap/app.php).
KHÔNG tạo app/Http/Kernel.php hay app/Exceptions/Handler.php.
Mọi đăng ký middleware alias và custom API exception rendering phải đặt trong bootstrap/app.php.
Khi thêm tính năng mới, tuân thủ 4 tầng: Routes -> FormRequest -> Thin Controller -> app/Services (hoặc app/Actions) -> Model -> API Resource.
```

---

## 6. Tình huống Tự kiểm tra (Bấm để xem đáp án)

<details>
<summary>Tình huống 1: Bạn nhờ AI thêm middleware kiểm tra quyền Admin và AI tạo file <code>app/Http/Kernel.php</code>. Điều gì đang sai?</summary>

AI đang dùng kiến thức cũ của Laravel 10. Từ Laravel 11/12+ trở đi, `app/Http/Kernel.php` không còn tồn tại trong cấu trúc mặc định. Bạn phải nhắc AI đăng ký alias middleware bên trong closure `->withMiddleware(...)` của file `bootstrap/app.php`.

</details>

<details>
<summary>Tình huống 2: Client gọi <code>POST /api/orders</code> nhưng nhận về HTTP <code>422</code>. Request đã chạy vào trong <code>OrderService</code> chưa?</summary>

**Chưa!** Mã `422 Unprocessable Entity` chứng tỏ request đã bị chặn ngay ở tầng **Entry/Guard (Form Request Validation)** trước khi method của Controller kịp thực thi. Bạn chỉ cần mở file `StoreOrderRequest.php` để xem rule nào đang không khớp payload gửi lên.

</details>

---

## 7. Checklist hoàn thành Bài 1

- [ ] Hiểu rõ vai trò của `public/index.php` và `bootstrap/app.php` trong Laravel 11/12+.
- [ ] Tự hình dung được 6 chặng của Request Lifecycle từ lúc gửi HTTP đến khi nhận JSON Response.
- [ ] Biết cách dựa vào HTTP Status Code (`401`, `403`, `404`, `422`, `500`) để đoán ngay lỗi nằm ở tầng nào.
- [ ] Đã thử đọc qua phần *Introduction* của [laravel.com/docs/lifecycle](https://laravel.com/docs/lifecycle).
