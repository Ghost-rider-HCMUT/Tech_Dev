# BÀI 5: Tầng Data Access — Migrations, Eloquent ORM, Chống N+1 & Transaction

- **Tài liệu gốc:** [Database Migrations](https://laravel.com/docs/migrations) | [Eloquent: Getting Started](https://laravel.com/docs/eloquent) | [Eloquent Relationships](https://laravel.com/docs/eloquent-relationships)
- **Tầng kiến trúc:** **Tầng 4 — Data Access Layer**
- **Mục tiêu cho người Vibe-Code:** Hiểu cách Eloquent quản lý bảng và quan hệ dữ liệu, biết 4 cái bẫy chết người ở tầng DB mà AI cực hay sinh ra (N+1 Query, Mass Assignment, quên Transaction, quên Index) và trả lời dứt khoát câu hỏi: *"Laravel có cần Repository Pattern không?"*

---

## 1. Migrations: "Git" dành riêng cho Database Schema

Trong môi trường doanh nghiệp, **cấm tuyệt đối** việc mở DBeaver / phpMyAdmin sửa cột trực tiếp trên database. Mọi thay đổi bảng đều phải đi qua file Migration (`database/migrations/`):
- **Index ngay từ Migration:** Các cột dùng để `WHERE`, `JOIN`, `ORDER BY` hoặc khóa ngoại (`user_id`, `status`, `created_at`) phải có `->index()` hoặc `->foreignId()->constrained()`.
- **Không sửa file Migration cũ đã lên Production:** Muốn thêm cột mới → tạo 1 file migration mới (`add_coupon_code_to_orders_table`).

---

## 2. Eloquent Model: Gọn, An toàn & Đúng trách nhiệm

Eloquent theo mẫu **Active Record**: mỗi Model (`app/Models/Order.php`) đại diện cho một bảng và đóng gói cấu trúc dữ liệu, ép kiểu (`casts`), quan hệ (`relationships`) và truy vấn tái sử dụng (`scopes`).

```php
// app/Models/Order.php — Model chuẩn doanh nghiệp
class Order extends Model
{
    use HasFactory;

    // 1. Whitelist cột cho phép gán hàng loạt (CẤM dùng $guarded = [] bừa bãi)
    protected $fillable = [
        'uuid',
        'user_id',
        'status',
        'total_amount',
        'shipping_address',
    ];

    // 2. Ép kiểu tự động (Laravel 11/12+ method casts())
    protected function casts(): array
    {
        return [
            'status'       => OrderStatus::class, // PHP 8.1+ Backed Enum!
            'total_amount' => 'integer',          // Lưu tiền bằng đơn vị nhỏ nhất (VND/cent)
            'paid_at'      => 'datetime',
        ];
    }

    // 3. Quan hệ dữ liệu rõ ràng
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    // 4. Query Scope — đóng gói bộ lọc nghiệp vụ hay lặp lại
    public function scopePending(Builder $query): void
    {
        $query->where('status', OrderStatus::Pending);
    }
}
```

---

## 3. Sát thủ hiệu năng số 1 của AI: Lỗi N+1 Query & Cách diệt tận gốc

Hãy xem sự khác biệt giữa **Lazy Loading (N+1)** và **Eager Loading (`with()`)** khi lấy danh sách 100 đơn hàng kèm tên khách hàng và sản phẩm:

![So sánh lỗi N+1 Query (Lazy Loading) với Eager Loading và DB Transaction ACID trong Laravel](./assets/bai05-eloquent-n-plus-1.svg)

```php
// ❌ AI rất hay viết kiểu này -> 1 query lấy 100 orders + 100 query lấy user = 101 queries!
$orders = Order::latest()->paginate(100);

// ✅ Chuẩn doanh nghiệp -> CHỈ ĐÚNG 2 QUERIES (dù 100 hay 10,000 bản ghi)!
$orders = Order::query()
    ->with(['user:id,name,email', 'items.product:id,name,price'])
    ->latest()
    ->paginate(20);
```

### Bật "Lá chắn tự động" chống N+1 trong `AppServiceProvider`
Đây là mẹo **Senior Laravel** cực mạnh cho người vibe code — thêm đúng 1 dòng này vào `AppServiceProvider::boot()`:

```php
// app/Providers/AppServiceProvider.php
public function boot(): void
{
    // Ở môi trường local/test: nếu AI viết code dính N+1 hoặc gán sai cột -> NÉM LỖI NGAY!
    Model::shouldBeStrict(! app()->isProduction());
}
```
Khi bật `Model::shouldBeStrict()`, bất cứ lúc nào AI quên `with()` gây Lazy Loading, Laravel sẽ nổ exception ngay trên máy bạn — không bao giờ để lọt lỗi N+1 lên production!

---

## 4. Toàn vẹn dữ liệu: `DB::transaction()` & Pessimistic Locking

Bất kỳ hành động nghiệp vụ nào ghi từ **2 bảng trở lên** (VD: tạo `orders` + tạo `order_items` + trừ `products.stock`) đều **bắt buộc** bọc trong `DB::transaction()`. Nếu bước trừ tồn kho lỗi, toàn bộ đơn hàng tự động Rollback, không bao giờ để lại "đơn ma".

```php
// Trong app/Actions/Orders/CreateOrderAction.php
return DB::transaction(function () use ($user, $data) {
    // Khóa dòng sản phẩm chống bán âm kho khi 2 người bấm mua cùng mili-giây!
    $product = Product::whereKey($data->productId)->lockForUpdate()->firstOrFail();

    if ($product->stock < $data->quantity) {
        throw new InsufficientStockException('Sản phẩm không đủ tồn kho.');
    }

    $product->decrement('stock', $data->quantity);
    $order = $user->orders()->create([...]);
    $order->items()->create([...]);

    return $order->load('items');
});
```

---

## 5. Góc nhìn Thực tế: Laravel có cần Repository Pattern không?

Nhiều người học N-Layer từ Java/C# hay ép AI tạo thêm `UserRepositoryInterface` + `EloquentUserRepository` cho mọi bảng. **Đừng máy móc!**

| Trường hợp | Có cần Repository Pattern? | Giải pháp tối ưu trong Laravel |
| :--- | :--- | :--- |
| 90% dự án SaaS, E-commerce, ERP dùng Eloquent + MySQL/PostgreSQL | **KHÔNG cần** (Eloquent vốn đã là lớp trừu tượng DB rất mạnh; bọc thêm dễ gây phình code) | Dùng **Eloquent Model + Query Scopes / Custom Query Builders** gọi từ Action/Service. |
| Dự án cần tổng hợp dữ liệu từ nhiều nguồn khác nhau (VD: đọc từ SQL + Elasticsearch + External API chung 1 nguồn) | **CÓ** | Tạo Repository/Query class riêng cho domain phức tạp đó (không áp đại trà cho bảng CRUD đơn giản). |

---

## 6. Mẫu Prompt Vibe-Code chuẩn cho Bài 5

```text
Thiết kế tầng Data cho module Orders:
- Tạo migration orders và order_items với foreignId()->constrained(), index trên (user_id, status, created_at).
- Model Order dùng $fillable tường minh, casts() với PHP Enum OrderStatus, và khai báo quan hệ BelongsTo/HasMany.
- Mọi danh sách API bắt buộc dùng paginate() và Eager Loading ->with([...]) chỉ select cột cần thiết.
- Thao tác tạo đơn + trừ kho phải bọc trong DB::transaction() kèm lockForUpdate().
```

---

## 7. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Tại sao lệnh <code>Model::shouldBeStrict(! app()->isProduction())</code> lại là "bảo bối" cho người Vibe-Code?</summary>

Nó kích hoạt 3 chế độ nghiêm ngặt cùng lúc trên môi trường dev/test: (1) Cấm Lazy Loading để bắt sống lỗi N+1 ngay lập tức, (2) Cấm âm thầm bỏ qua cột không nằm trong `$fillable`, (3) Cấm truy cập thuộc tính không tồn tại trên Model (tránh lỗi gõ nhầm tên cột mà trả về `null` ngầm).

</details>

<details>
<summary>Tình huống 2: Hai khách hàng bấm đặt món hàng cuối cùng (stock = 1) ở đúng cùng một thời điểm. <code>DB::transaction()</code> một mình có đủ chặn bán âm kho không?</summary>

**Chưa đủ!** Transaction chỉ đảm bảo Rollback khi lỗi, còn để chặn 2 request cùng đọc `stock = 1` song song (Race Condition), bạn phải thêm **`->lockForUpdate()`** (Pessimistic Lock) bên trong `DB::transaction()` để request thứ 2 chờ request thứ 1 trừ xong mới đọc!

</details>

---

## 8. Checklist hoàn thành Bài 5

- [ ] Nắm nguyên tắc quản lý DB 100% qua Migration và đánh Index cho cột lọc/khóa ngoại.
- [ ] Hiểu cơ chế lỗi N+1 và cách xử lý bằng `with()` + `Model::shouldBeStrict()`.
- [ ] Biết dùng `DB::transaction()` + `lockForUpdate()` khi trừ kho / chuyển tiền.
- [ ] Hiểu rõ khi nào dùng Eloquent + Scopes thay vì Repository Pattern rườm rà.
