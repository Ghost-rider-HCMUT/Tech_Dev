# Checklist Soi Code AI Khi Vibe-Code Laravel & Cách Sửa Chuẩn Doanh Nghiệp

Mỗi khi AI vừa viết xong một tính năng mới, bạn chỉ cần **quét nhanh 12 mục dưới đây trong 2 phút** (tick trực tiếp vào ô vuông — trình duyệt tự lưu trạng thái). Nếu dính bất kỳ lỗi nào, copy đúng câu nhắc đi kèm gửi lại cho AI!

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

## Nhóm B: Lỗi Bảo mật (Security — Ưu tiên số 1!)

- [ ] **5. Gọi `env('...')` trực tiếp trong `app/`:** Khi deploy chạy `php artisan config:cache`, `env()` trả về `null` làm sập tính năng!
  - *Cách sửa:* Đưa biến vào `config/services.php` (hoặc file config riêng) và gọi `config('services.xxx')`.
- [ ] **6. Dùng `$request->all()` hoặc mở `$guarded = []`:** Mở toang lỗ hổng **Mass Assignment** (hacker tự gửi `"role": "admin"` hoặc `"status": "paid"`).
  - *Cách sửa:* Khai báo `$fillable` tường minh trên Model và chỉ dùng `$request->validated()` từ `FormRequest`.
- [ ] **7. Trả thẳng Eloquent Model ra JSON (`return response()->json($user)`):** Dễ vô tình làm lộ cột nội bộ/nhạy cảm khi DB thêm cột mới.
  - *Cách sửa:* Luôn bọc qua `UserResource` / `OrderResource` và dùng `$this->whenLoaded(...)` cho quan hệ.
- [ ] **8. Quên Authorization (IDOR — User A sửa/xem được dữ liệu của User B):** Chỉ kiểm tra `auth:sanctum` mà quên kiểm tra chủ sở hữu bản ghi!
  - *Cách sửa:* Tạo **Policy** (`OrderPolicy`) và bắt buộc gọi `Gate::authorize('view', $order)` hoặc kiểm tra trong `FormRequest::authorize()`.

---

## Nhóm C: Lỗi Hiệu năng, Dữ liệu & Vận hành

- [ ] **9. Lỗi N+1 Query & gọi `Model::all()` không phân trang:** AI lấy danh sách bằng `Order::all()` rồi truy cập `$order->user->name` trong Resource/vòng lặp.
  - *Cách sửa:* Dùng `->with([...])->paginate(20)` và bật `Model::shouldBeStrict(! app()->isProduction())` trong `AppServiceProvider::boot()`.
- [ ] **10. Ghi nhiều bảng liên quan mà quên `DB::transaction()` (và `lockForUpdate()` khi trừ kho/tiền):**
  - *Cách sửa:* Bọc toàn bộ cụm thao tác ghi trong `DB::transaction(fn () => ...)` và khóa dòng nhạy cảm bằng `lockForUpdate()`.
- [ ] **11. Gửi Mail / gọi API đối tác đồng bộ trong HTTP Request (hoặc dispatch Job trong Transaction mà quên `afterCommit()`):**
  - *Cách sửa:* Đẩy sang `ShouldQueue` Job/Listener có `$tries`, `$backoff` và gọi `->afterCommit()`.
- [ ] **12. Giao code không kèm Feature Test:** Không có bằng chứng tự động rằng endpoint chạy đúng và không làm gãy tính năng cũ.
  - *Cách sửa:* Yêu cầu AI viết `tests/Feature/...Test.php` phủ đủ Happy Path + `401 / 403 / 422` và chạy xanh `php artisan test`.

---

## Câu Prompt "Phản đòn" Copy-Paste Khi Bắt Gặp Lỗi

```text
Hãy review lại PR/code vừa tạo theo Checklist Enterprise Laravel 12:
1. Kiểm tra Controller có vượt quá 20 dòng hoặc chứa query DB trực tiếp không -> đẩy sang Action/Service.
2. Kiểm tra có gọi env() ngoài thư mục config/, dùng $request->all(), hay trả thẳng Model ra JSON không.
3. Kiểm tra N+1 query (with + paginate), Authorization Policy cho mọi route có tham số bản ghi, và DB::transaction + afterCommit() cho thao tác ghi nhiều bảng.
4. Viết/cập nhật Feature Tests và chạy `php artisan test` xác nhận pass 100%.
```
