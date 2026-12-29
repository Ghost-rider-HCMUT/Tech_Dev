# Checklist Soi Code AI Khi Vibe-Code Laravel & Cách Sửa Chuẩn Doanh Nghiệp

Mỗi khi AI vừa viết xong một tính năng mới, bạn chỉ cần **quét nhanh 16 mục dưới đây trong 2 phút** (tick trực tiếp vào ô vuông — trình duyệt tự lưu trạng thái). Nếu dính bất kỳ lỗi nào, copy đúng câu nhắc đi kèm gửi lại cho AI!

---

## Nhóm A: Lỗi Kiến trúc & Tách tầng (N-Layer)

- [ ] **1. Fat Controller (Nhồi logic + query + validate vào Controller):** Controller dài > 25 dòng, có `DB::table`, `if/else` tính giá, hay `Mail::send`.
  - *Cách sửa:* Tách Validation ra `FormRequest`, tách nghiệp vụ ra `app/Actions/` hoặc `app/Services/`, tách output ra `JsonResource`.
- [ ] **2. Dùng kiến trúc cũ Laravel 10 (tạo `app/Http/Kernel.php` hoặc `app/Exceptions/Handler.php`):**
  - *Cách sửa:* Yêu cầu chuyển toàn bộ cấu hình Middleware và Exception Rendering vào `bootstrap/app.php` (chuẩn Laravel 11/12+).
- [ ] **3. Truyền nguyên `Illuminate\Http\Request` vào Service/Action:** Làm tầng Business bị dính chặt vào HTTP, không gọi lại được từ Queue Job hay CLI.
  - *Cách sửa:* Service/Action chỉ nhận `User`, `Model`, mảng `$validated`, hoặc `readonly` DTO.
- [ ] **4. Khởi tạo Service bằng `new MyService()` thay vì Dependency Injection:**
  - *Cách sửa:* Inject qua `__construct(private readonly MyService $service)` để Service Container tự quản lý và dễ mock khi test.

---

## Nhóm B: Lỗi An toàn thông tin (InfoSec / OWASP — Ưu tiên số 1!)

- [ ] **5. Gọi `env('...')` trực tiếp trong `app/` hoặc hardcode API Key / đẩy `.env` lên Git:** Khi deploy chạy `php artisan config:cache`, `env()` trả về `null` làm sập tính năng, còn lộ secret lên Git sẽ bị bot quét chiếm quyền trong vài phút!
  - *Cách sửa:* Đưa biến vào `config/services.php` và gọi `config('services.xxx')`; khóa chặt `.env` trong `.gitignore`.
- [ ] **6. Dùng `$request->all()` hoặc mở `$guarded = []` (Mass Assignment):** Hacker tự gửi `"role": "admin"` hoặc `"status": "paid"`.
  - *Cách sửa:* Khai báo `$fillable` tường minh trên Model và chỉ dùng `$request->validated()` từ `FormRequest`.
- [ ] **7. Trả thẳng Eloquent Model ra JSON (`return response()->json($user)`) hoặc ghi log dữ liệu nhạy cảm (PII):** Vô tình lộ mật khẩu, token, giá vốn, CCCD ra API hoặc file log.
  - *Cách sửa:* Luôn bọc qua `JsonResource` (`whenLoaded()`), mã hóa cột cực nhạy cảm bằng cast `'encrypted'`, và cấm log mật khẩu/token/PII.
- [ ] **8. Quên Authorization (IDOR — User A xem/sửa trộm dữ liệu của User B):** Chỉ kiểm tra `auth:sanctum` mà quên kiểm tra chủ sở hữu bản ghi!
  - *Cách sửa:* Tạo **Policy** (`OrderPolicy`), bắt buộc gọi `Gate::authorize(...)` và ưu tiên dùng UUID/ULID thay vì ID tự tăng trên URL.
- [ ] **9. SQL Injection (`DB::raw` nối chuỗi) hoặc XSS (`{!! $input !!}`):** Cho phép chèn mã SQL đọc/xóa DB hoặc chạy JavaScript đánh cắp phiên.
  - *Cách sửa:* Chỉ dùng Eloquent / Query Builder bindings (`whereRaw('price > ?', [$min])`), allow-list cho cột `orderBy`, và dùng `{{ ... }}` thay vì `{!! ... !!}`.
- [ ] **10. Upload file thẳng vào `public/` hoặc không kiểm tra MIME/dung lượng (RCE / Path Traversal):** Hacker tải lên file `.php` rồi truy cập URL chạy mã độc trên server.
  - *Cách sửa:* Validate `mimes` + `max`, lưu vào **private disk** (`Storage::disk('local')` / S3) bằng tên hash ngẫu nhiên và kiểm Policy trước khi `Storage::download()`.
- [ ] **11. Thiếu Rate Limit ở Login/OTP hoặc Webhook thanh toán không kiểm chữ ký HMAC:** Bị brute-force mật khẩu/OTP hoặc giả mạo thông báo "đã thanh toán".
  - *Cách sửa:* Gắn `throttle:5,1` cho auth/OTP, đặt thời hạn cho Sanctum Token, và xác thực Webhook bằng `hash_equals()` + Idempotency.
- [ ] **12. Cấu hình Production lỏng (`APP_DEBUG=true`, `CORS '*'`, gói thư viện dính CVE):** Lộ stack trace + cấu trúc server và lỗ hổng từ thư viện cũ.
  - *Cách sửa:* Bắt buộc `APP_DEBUG=false`, khóa đúng domain trong `config/cors.php`, thêm Security Headers và chạy `composer audit` trước khi release.

---

## Nhóm C: Lỗi Hiệu năng, Dữ liệu & Vận hành

- [ ] **13. Lỗi N+1 Query & gọi `Model::all()` không phân trang:** AI lấy danh sách bằng `Order::all()` rồi truy cập `$order->user->name` trong Resource/vòng lặp.
  - *Cách sửa:* Dùng `->with([...])->paginate(20)` và bật `Model::shouldBeStrict(! app()->isProduction())` trong `AppServiceProvider::boot()`.
- [ ] **14. Ghi nhiều bảng liên quan mà quên `DB::transaction()` (và `lockForUpdate()` khi trừ kho/tiền):**
  - *Cách sửa:* Bọc toàn bộ cụm thao tác ghi trong `DB::transaction(fn () => ...)` và khóa dòng nhạy cảm bằng `lockForUpdate()`.
- [ ] **15. Gửi Mail / gọi API đối tác đồng bộ trong HTTP Request (hoặc dispatch Job trong Transaction mà quên `afterCommit()`):**
  - *Cách sửa:* Đẩy sang `ShouldQueue` Job/Listener có `$tries`, `$backoff` và gọi `->afterCommit()`.
- [ ] **16. Giao code không kèm Feature Test:** Không có bằng chứng tự động rằng endpoint chạy đúng và không làm gãy tính năng cũ.
  - *Cách sửa:* Yêu cầu AI viết `tests/Feature/...Test.php` phủ đủ Happy Path + `401 / 403 / 422` và chạy xanh `php artisan test`.

---

## Câu Prompt "Phản đòn" Copy-Paste Khi Bắt Gặp Lỗi

```text
Hãy review lại PR/code vừa tạo theo Checklist Enterprise & OWASP Laravel 12:
1. Kiến trúc: Controller có vượt quá 20 dòng hoặc chứa query DB trực tiếp không -> đẩy sang Action/Service.
2. An toàn thông tin (OWASP): kiểm tra env() ngoài config/, $request->all(), trả thẳng Model ra JSON, SQLi (DB::raw nối chuỗi), IDOR (thiếu Policy), Upload file vào public/, thiếu hash_equals() ở Webhook, thiếu throttle cho login/OTP và log chứa PII.
3. Dữ liệu & hiệu năng: kiểm tra N+1 (with + paginate), DB::transaction + lockForUpdate + afterCommit().
4. Kiểm thử: viết/cập nhật Feature Tests (cả 401/403/422), chạy `php artisan test` và `composer audit`.
```
