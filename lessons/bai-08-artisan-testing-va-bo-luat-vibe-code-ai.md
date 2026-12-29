# BÀI 8: Vũ khí Vibe-Code Doanh nghiệp — Artisan CLI, Feature Tests & Bộ Luật `AGENTS.md`

- **Tài liệu gốc:** [Artisan Console](https://laravel.com/docs/artisan) | [Testing: Getting Started](https://laravel.com/docs/testing) | [HTTP Tests](https://laravel.com/docs/http-tests)
- **Tầng kiến trúc:** Quy trình Kiểm soát Chất lượng & Điều phối AI (AI-Assisted Engineering)
- **Mục tiêu cho người Vibe-Code:** Biến bạn từ "người bấm chấp nhận code AI mù quáng" thành **Tech Lead chỉ đạo AI** — dùng Artisan để soi hệ thống, dùng Feature Tests để chứng minh code chạy đúng, và dùng file `AGENTS.md` để khóa chặt chuẩn N-Layer ngay từ đầu.

---

## 1. Quy trình 5 Bước Vibe-Code Chuẩn Doanh nghiệp (Vibe-Code Loop)

Đừng bao giờ đưa cho AI một câu prompt chung chung kiểu *"Làm cho tôi app bán hàng"*. Hãy vận hành đúng vòng lặp 5 bước sau cho **từng tính năng nhỏ**:

![Quy trình 5 bước Vibe-Code Laravel chuẩn doanh nghiệp với AGENTS.md, Reverse Trace và Feature Tests](./assets/bai08-vibe-code-ai-workflow.svg)

1. **Bước 1 — Nạp Luật Kiến Trúc (`AGENTS.md` / `.cursorrules`):** Khóa chặt cấu trúc 4 tầng N-Layer, chuẩn Laravel 11/12+, cấm Fat Controller, cấm `env()` sai chỗ.
2. **Bước 2 — Prompt theo Tầng & Hợp đồng dữ liệu:** Gọi đúng từ khóa Laravel (*FormRequest, Policy, Action/Service, Resource, Migration, Feature Test*).
3. **Bước 3 — Reverse Tracing (Đọc ngược 2 phút):** Sau khi AI sinh code, bạn tự dò nhanh đúng 1 vòng: `Route → Middleware → FormRequest → Policy → Controller → Action → Model → Resource` để chắc chắn không bị trộn tầng.
4. **Bước 4 — Chạy Lưới An Toàn (`php artisan test`):** Ép AI luôn viết **Feature Test** (cả Happy Path lẫn Error Path `401/403/422`) và chạy xanh 100%.
5. **Bước 5 — Quét Anti-Patterns & Ship:** Kiểm tra nhanh N+1, `$fillable`, `DB::transaction`, rồi commit sạch sẽ.

---

## 2. Bộ 8 Lệnh Artisan "Soi X-Quang" Dự án Cho Người Vibe-Code

Bạn không cần thuộc hết 100 lệnh Artisan — chỉ cần nhớ đúng 8 lệnh này để kiểm tra bất kỳ dự án nào AI vừa tạo:

| Lệnh Artisan | Tác dụng thực chiến |
| :--- | :--- |
| `php artisan about` | Xem nhanh phiên bản PHP/Laravel, môi trường, driver Cache/Queue/DB. |
| `php artisan route:list --path=api` | In ra toàn bộ bản đồ API, HTTP method, middleware và Controller đích. |
| `php artisan model:show Order` | Soi X-quang bảng `orders`: danh sách cột, index, casts, relationships, observers! |
| `php artisan migrate:fresh --seed` | Xóa sạch DB local, chạy lại toàn bộ migration + dữ liệu mẫu từ đầu (test migration có sạch không). |
| `php artisan test` | Chạy toàn bộ bộ Feature & Unit Tests (thêm `--filter=OrderTest` để chạy riêng 1 module). |
| `php artisan tinker` | Mở shell tương tác chạy thử câu query Eloquent hoặc gọi thử 1 Action ngay lập tức. |
| `php artisan queue:work` | Chạy Worker cục bộ để test xem Queue Jobs có chạy thành công không. |
| `php artisan optimize:clear` | Xóa sạch mọi cache config/route/view khi thấy sửa code mà chưa nhận. |

---

## 3. Feature Testing: "Phanh ABS" Sống Còn Khi Vibe-Code

Nỗi sợ lớn nhất khi vibe code là: **bảo AI thêm tính năng mới, AI vô tình làm hỏng 3 tính năng cũ!**
Cách giải quyết duy nhất chuẩn doanh nghiệp là **Feature Tests** (test nguyên cả 1 luồng HTTP đi xuyên từ Route → Middleware → FormRequest → Policy → Controller → Action → Database → JSON Response!).

Bạn không cần tự gõ tay từng dòng test — bạn chỉ cần **đọc hiểu cấu trúc 3 phần (Arrange – Act – Assert)** dưới đây để bắt AI viết đủ test case:

```php
// tests/Feature/Api/V1/CreateOrderTest.php
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class); // Tự reset DB sạch sau mỗi bài test

it('allows authenticated user to create an order and decrements stock', function () {
    // 1. ARRANGE: Chuẩn bị dữ liệu giả bằng Factory
    $user = User::factory()->create();
    $product = Product::factory()->create(['stock' => 10, 'price' => 50000]);

    // 2. ACT: Giả lập HTTP POST đi xuyên toàn bộ 4 tầng N-Layer
    $response = $this->actingAs($user)
        ->postJson('/api/v1/orders', [
            'shipping_address' => '123 Lê Lợi, Q.1, TP.HCM',
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ]);

    // 3. ASSERT: Kiểm chứng HTTP Status, JSON Structure & Database thật!
    $response->assertCreated()
        ->assertJsonPath('data.total', 100000);

    $this->assertDatabaseHas('products', ['id' => $product->id, 'stock' => 8]);
});

it('rejects invalid payload with 422 validation error', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson('/api/v1/orders', ['items' => []])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['shipping_address', 'items']);
});
```

> **Mẹo Vibe-Code Đỉnh Cao:** Mỗi khi có bug, thay vì bảo AI *"Sửa lỗi X cho tôi"*, hãy bảo:
> *"Hãy viết trước 1 Feature Test tái hiện lỗi X (chạy phải đỏ/fail), sau đó sửa code ở tầng phù hợp cho tới khi toàn bộ `php artisan test` xanh 100%."*

---

## 4. Bài Tập Tốt Nghiệp: Sở Hữu File `AGENTS.md` Của Riêng Bạn

Bạn đã có sẵn bản mẫu chuẩn doanh nghiệp tại trang [Template Luật Kiến Trúc AGENTS.md](../docs/template-ai-rules-n-layer.html). Bài thực hành cuối khóa để kiểm chứng mình thực sự đã nắm kiến trúc:

1. Khởi tạo 1 mini-project Laravel (`composer create-project laravel/laravel mini-orders`).
2. Copy file `AGENTS.md` từ sổ tay vào thư mục gốc dự án.
3. Thử yêu cầu AI xây dựng trọn vẹn 1 luồng **Quản lý Đơn hàng (Create / List / Show / Cancel)**.
4. Dùng lệnh `php artisan route:list`, `php artisan model:show Order` và `php artisan test` để nghiệm thu.
5. Soi code AI bằng [Checklist 12 Lỗi AI Hay Mắc](../docs/checklist-soi-code-ai.html).

---

## 5. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Bạn vừa tạo xong 5 tính năng với AI, sau đó bảo AI nâng cấp logic giảm giá ở <code>CreateOrderAction</code>. Làm sao biết chắc chắn 4 tính năng kia không bị gãy ngầm?</summary>

Chạy **`php artisan test`**! Nếu mỗi tính năng đều có sẵn bộ Feature Test (dùng `RefreshDatabase` và Factory), chỉ mất 2–5 giây để xác minh toàn bộ hệ thống từ Route tới DB vẫn hoạt động hoàn hảo.

</details>

<details>
<summary>Tình huống 2: Giữa Unit Test và Feature Test, người mới học vibe code Laravel nên ưu tiên bắt AI viết loại nào trước?</summary>

Ưu tiên **Feature Test (HTTP Tests)** trước! Vì Feature Test kiểm tra xuyên suốt cả 4 tầng N-Layer thật (Route, Middleware, FormRequest, Policy, Controller, Service/Action, Eloquent, Resource) — bắt được cả lỗi wiring, lỗi SQL, lỗi validation lẫn lỗi phân quyền chỉ trong vài dòng code.

</details>

---

## 6. Checklist tốt nghiệp toàn khóa

- [ ] Biết dùng `route:list`, `model:show`, `tinker`, và `php artisan test` để kiểm tra dự án AI tạo ra.
- [ ] Hiểu cấu trúc *Arrange – Act – Assert* của một Feature Test và luôn yêu cầu AI viết test cho Happy Path + `401/403/422`.
- [ ] Đã lưu sẵn [Template AGENTS.md](../docs/template-ai-rules-n-layer.html) và biết tùy biến theo dự án của mình.
- [ ] Tự tin thực hiện quy trình **Reverse Tracing** cho bất kỳ endpoint Laravel nào trong dưới 3 phút!
