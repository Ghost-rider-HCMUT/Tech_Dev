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

## 4. Luật Thép Bảo mật Doanh nghiệp (Security Checklist cho Vibe-Code)

| Quy tắc Bảo mật | Lỗi AI hay mắc | Cách làm chuẩn Enterprise |
| :--- | :--- | :--- |
| **1. `config()` vs `env()`** | Gọi `env('STRIPE_KEY')` thẳng trong Service/Controller | **Chỉ gọi `env()` trong `config/*.php`**. Mọi code khác gọi `config('services.stripe.key')`. *(Nếu không, khi chạy `php artisan config:cache` ở production, `env()` sẽ trả về `null`!)* |
| **2. Chống SQL Injection** | Dùng `DB::raw("... WHERE name = '$input'")` | Dùng Eloquent / Query Builder hoặc truyền bindings `whereRaw('price > ?', [$min])`. |
| **3. Chống Mass Assignment** | Mở `$guarded = []` hoặc dùng `$request->all()` | Khai báo `$fillable` tường minh + truyền `$request->validated()`. |
| **4. Chống lộ Stack Trace** | Quên tắt debug khi lên server | Production **bắt buộc** `APP_DEBUG=false`, `APP_ENV=production`. |
| **5. Rate Limiting & Auth** | API login / gửi OTP không có giới hạn tốc độ | Gắn `throttle:5,1` cho endpoint nhạy cảm (login, forgot-password, OTP) để chặn brute-force. |
| **6. Bí mật & Git** | Commit nhầm `.env` hoặc hardcode API key | `.env` luôn nằm trong `.gitignore`; chỉ commit `.env.example` với giá trị rỗng. |

---

## 5. Mẫu Prompt Vibe-Code chuẩn cho Bài 7

```text
Thiết lập chuẩn vận hành & bảo mật cho API:
- Tạo custom domain exception App\Exceptions\BusinessRuleException và render JSON chuẩn { error, message } trong bootstrap/app.php cho mọi route api/*.
- Không dùng try/catch chung chung trong Controller.
- Toàn bộ khóa cấu hình bên thứ 3 khai báo trong config/services.php và đọc qua config(), CẤM gọi env() trong app/.
- Gắn RateLimiter riêng ('auth-attempts': 5 lần/phút theo IP + email) cho POST /api/v1/login.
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
- [ ] Biết đọc `storage/logs/laravel.log` và kiểm tra 6 điểm bảo mật OWASP cơ bản.
