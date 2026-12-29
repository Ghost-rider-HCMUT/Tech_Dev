# BÀI 7: Vận hành & Bảo mật Chuẩn Doanh nghiệp — Cache, Logging, Exception & OWASP

- **Tài liệu gốc:** [Cache](https://laravel.com/docs/cache) | [Error Handling](https://laravel.com/docs/errors) | [Logging](https://laravel.com/docs/logging) | [Configuration](https://laravel.com/docs/configuration)
- **Tầng kiến trúc:** Cross-Cutting Concerns (Hiệu năng · Quan sát · Bảo mật)
- **Mục tiêu cho người Vibe-Code:** Biết cách bảo vệ ứng dụng trước các lỗ hổng web phổ biến, chuẩn hóa format JSON khi xảy ra lỗi, biết cách dùng Cache không bị sai dữ liệu cũ, và đọc log cực nhanh để bắt AI fix bug trúng đích.

---

## 1. Bức tranh 3 lớp Vận hành & Phòng thủ Enterprise

![Sơ đồ 3 lớp Vận hành Doanh nghiệp: Cache-Aside, Centralized Exception Logging và OWASP Security](./assets/bai07-cache-observability-security.svg)

---

## 2. Caching: Tăng tốc 10× nhưng phải biết cách xóa Cache (Invalidation)

Với dữ liệu **đọc cực nhiều, ít thay đổi** (danh mục sản phẩm, cài đặt hệ thống, bảng giá), dùng mô hình **Cache-Aside** qua `Cache::remember()`:

```php
// Đọc từ Redis trước; nếu chưa có mới query DB rồi lưu 10 phút
$categories = Cache::remember('catalog:categories:active', now()->addMinutes(10), function () {
    return Category::query()->active()->orderBy('sort_order')->get();
});

// QUAN TRỌNG: Khi Admin thêm/sửa/xóa Category -> Xóa cache ngay!
Cache::forget('catalog:categories:active');
```

> **Quy tắc cho người Vibe-Code:** Đừng bao giờ cache dữ liệu tài chính nhạy cảm theo thời gian thực (số dư ví, tồn kho lúc checkout). Và luôn hỏi AI: *"Khi dữ liệu này thay đổi, cache key này sẽ được xóa (`Cache::forget`) ở chỗ nào?"*

---

## 3. Centralized Exception Handling & Structured Logging

### 3.1. Chuẩn hóa lỗi API tập trung tại `bootstrap/app.php`
Thay vì viết `try { ... } catch (\Exception $e) { return response()->json(...); }` lặp đi lặp lại trong 50 Controller, chuẩn doanh nghiệp ném **Domain Exception** rõ nghĩa (VD: `InsufficientStockException`) và chuyển hóa thành JSON tập trung ở `bootstrap/app.php`:

```php
// bootstrap/app.php
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(function (InsufficientStockException $e, Request $request) {
        if ($request->is('api/*')) {
            return response()->json([
                'error'   => 'INSUFFICIENT_STOCK',
                'message' => $e->getMessage(),
            ], 409);
        }
    });
})
```

### 3.2. Structured Logging — Ghi log có ngữ cảnh, không lộ bí mật
- Xem log tại `storage/logs/laravel.log` (trên production nên bật kênh `daily` để tự xoay file theo ngày).
- Luôn ghi log kèm **context** (`Log::error('Payment failed', ['order_id' => $order->id, 'gateway' => 'vnpay'])`).
- **CẤM TUYỆT ĐỐI** ghi log mật khẩu, JWT token, số thẻ tín dụng hoặc CCCD (PII)!

---

## 4. Bản đồ An toàn thông tin Chuẩn Doanh nghiệp (OWASP Top 10 trong Laravel)

Khi vibe code với AI, đừng bao giờ tin rằng "API chạy ra HTTP 200 là xong". Hãy ép AI tuân thủ đủ **10 lớp phòng thủ an toàn thông tin** dưới đây:

| Nguy cơ An toàn thông tin | Kiểu thiết kế lỏ AI hay sinh ra | Cách làm chuẩn Enterprise trong Laravel |
| :--- | :--- | :--- |
| **1. `config()` vs `env()`** | Gọi `env('STRIPE_KEY')` thẳng trong Service/Controller | **Chỉ gọi `env()` trong `config/*.php`**. Mọi code khác gọi `config('services.stripe.key')`. *(Nếu không, khi chạy `php artisan config:cache` ở production, `env()` sẽ trả về `null`!)* |
| **2. Chống SQL Injection (A03)** | Nối chuỗi vào `DB::raw("... WHERE name = '$input'")` hoặc `orderByRaw($request->sort)` | Dùng Eloquent / Query Builder hoặc truyền tham số bindings `whereRaw('price > ?', [$min])`; với cột sắp xếp, luôn đối chiếu **allow-list** (`in_array($sort, ['created_at', 'total'])`). |
| **3. Chống IDOR / Broken Access Control (A01)** | Chỉ gắn `auth:sanctum` mà quên kiểm tra chủ sở hữu bản ghi `{order}` | Mọi route có tham số bản ghi phải gọi **Policy** (`Gate::authorize('view', $order)`), ưu tiên dùng **UUID/ULID** thay vì ID số tự tăng (`1, 2, 3`) trên URL công khai. |
| **4. Chống Mass Assignment** | Mở `$guarded = []` hoặc truyền thẳng `$request->all()` vào `create()`/`update()` | Khai báo `$fillable` tường minh trên Model + chỉ dùng `$request->validated()` từ `FormRequest`. |
| **5. Chống XSS & CSRF** | Dùng `{!! $comment !!}` hiển thị nội dung người dùng hoặc tắt CSRF cho web cookie | Dùng `{{ $comment }}` (tự escape HTML); giữ `@csrf` cho form web; bật cookie `HttpOnly`, `Secure`, `SameSite=Lax`. |
| **6. Xác thực, Hashing & Rate Limiting (A07)** | Lưu mật khẩu bằng `md5()`/`sha1()`, API login/OTP không giới hạn số lần gọi, token không hết hạn | Băm mật khẩu bằng `Hash::make()` (Bcrypt/Argon2id), gắn `throttle:5,1` theo IP + email cho login/OTP/reset-password, và đặt `expiration` cho Sanctum Token. |
| **7. Upload file an toàn (Chống RCE & Path Traversal)** | Lưu file vào `public/uploads/` theo tên gốc người dùng gửi lên | Validate chặt `mimes:jpg,png,pdf|max:5120`, lưu vào **private disk** (`Storage::disk('local')` hoặc S3) bằng tên hash ngẫu nhiên, kiểm Policy trước khi `Storage::download()`. |
| **8. Xác thực Webhook thanh toán (HMAC & Replay)** | Tin luôn JSON gửi tới `/api/webhooks/payment` mà không kiểm chữ ký | So sánh chữ ký mật mã bằng **`hash_equals()`** (chống timing attack), kiểm tra timestamp và kiểm tra **Idempotency** (đơn đã paid thì bỏ qua, không cộng trùng). |
| **9. Mã hóa dữ liệu nhạy cảm, CORS & Headers (A02)** | Bật `APP_DEBUG=true`, mở `CORS ['*']` kèm credentials, lưu khóa bí mật dạng text thường trong DB, ghi log mật khẩu/CCCD | Đặt `APP_DEBUG=false`; khóa tên miền cụ thể trong `config/cors.php`; mã hóa cột cực nhạy cảm bằng cast **`'encrypted'`** (AES-256); cấm tuyệt đối log mật khẩu/token/PII; gắn Security Headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, HSTS). |
| **10. Kiểm tra chuỗi cung ứng (`composer audit`)** | Cài gói thư viện cũ có lỗ hổng CVE hoặc commit nhầm `.env` lên Git | `.env` luôn nằm trong `.gitignore`; chạy định kỳ **`composer audit`** (và `npm audit`) trong CI/CD để phát hiện ngay gói chứa lỗ hổng bảo mật đã công bố. |

### 4.1. Code mẫu 3 chốt bảo mật thực chiến hay bị quên nhất

```php
// 1. Upload file an toàn: lưu vào Private Disk bằng tên hash ngẫu nhiên (KHÔNG lưu thẳng public/)
$path = $request->file('invoice')->store('private/invoices', 'local');

// Chỉ trả file sau khi Policy xác nhận đúng chủ đơn
public function downloadInvoice(Order $order): StreamedResponse
{
    Gate::authorize('view', $order);
    return Storage::disk('local')->download($order->invoice_path);
}

// 2. Xác thực chữ ký Webhook thanh toán (chống giả mạo & chống timing attack)
$expected = hash_hmac('sha256', $request->getContent(), config('services.payment.webhook_secret'));
$actual   = (string) $request->header('X-Webhook-Signature', '');
abort_unless(hash_equals($expected, $actual), 401, 'Invalid webhook signature');

// 3. Mã hóa cột cực nhạy cảm ngay trong Eloquent Model (AES-256-CBC dùng APP_KEY)
protected function casts(): array
{
    return [
        'bank_account_number' => 'encrypted',
        'partner_api_secret'  => 'encrypted',
    ];
}
```

---

## 5. Mẫu Prompt Vibe-Code chuẩn cho Bài 7

```text
Thiết lập chuẩn vận hành & an toàn thông tin (OWASP) cho API:
- Tạo custom domain exception App\Exceptions\BusinessRuleException và render JSON chuẩn { error, message } trong bootstrap/app.php cho mọi route api/*.
- Không dùng try/catch chung chung trong Controller; KHÔNG ghi log mật khẩu, token hay dữ liệu PII.
- Toàn bộ khóa cấu hình bên thứ 3 khai báo trong config/services.php và đọc qua config(), CẤM gọi env() trong app/.
- Gắn RateLimiter riêng ('auth-attempts': 5 lần/phút theo IP + email) cho POST /api/v1/login và đặt expiration cho Sanctum Token.
- Với endpoint upload file: validate mimes + max size, lưu vào private disk (Storage::disk('local')) và kiểm tra Policy khi tải về.
- Với endpoint Webhook thanh toán: xác thực chữ ký HMAC bằng hash_equals() và đảm bảo Idempotency.
- Kiểm tra config/cors.php khóa đúng domain Frontend (cấm wildcard '*' kèm credentials) và chạy composer audit báo cáo nếu có CVE.
```

---

## 6. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Web chạy trên máy local bình thường, nhưng deploy lên Production chạy lệnh <code>php artisan optimize</code> (có <code>config:cache</code>) thì tính năng gửi SMS báo lỗi thiếu API Key. Nguyên nhân là gì?</summary>

99% do AI đã gọi trực tiếp **`env('SMS_API_KEY')`** bên trong class Service thay vì đưa vào file `config/services.php` rồi gọi `config('services.sms.key')`. Khi config được cache, Laravel không đọc file `.env` nữa nên `env()` luôn trả `null`!

</details>

<details>
<summary>Tình huống 2: Khi nhận lỗi 500 trên local, bạn nên copy gì từ <code>storage/logs/laravel.log</code> gửi cho AI để sửa nhanh nhất?</summary>

Copy **dòng thông báo lỗi chính + 10–15 dòng đầu của Stack Trace có chứa thư mục `app/`** (không cần copy 200 dòng `vendor/`). AI sẽ thấy ngay file, số dòng và nguyên nhân gốc.

</details>

---

## 7. Checklist hoàn thành Bài 7

- [ ] Hiểu mô hình Cache-Aside (`Cache::remember` + `Cache::forget` khi dữ liệu đổi).
- [ ] Nắm cách gom Exception Rendering về `bootstrap/app.php` thay vì `try/catch` tràn lan.
- [ ] Nắm vững luật bất di bất dịch: chỉ gọi `env()` trong `config/*.php`, còn lại dùng `config()`.
- [ ] Biết đọc `storage/logs/laravel.log` có ngữ cảnh và cam kết không ghi mật khẩu/token/PII vào log.
- [ ] Nắm trọn 10 điểm phòng thủ an toàn thông tin OWASP (SQLi, IDOR, Mass Assignment, XSS/CSRF, Hashing/Rate Limit, Upload Private Disk, Webhook `hash_equals()`, `encrypted` cast, CORS và `composer audit`).
