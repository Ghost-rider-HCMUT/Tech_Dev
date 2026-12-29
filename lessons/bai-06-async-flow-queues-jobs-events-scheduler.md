# BÀI 6: Luồng Bất đồng bộ (Async Flow) — Queues, Jobs, Events & Task Scheduler

- **Tài liệu gốc:** [Queues](https://laravel.com/docs/queues) | [Events](https://laravel.com/docs/events) | [Task Scheduling](https://laravel.com/docs/scheduling)
- **Tầng kiến trúc:** **Tầng 3 Mở rộng — Asynchronous Processing & Decoupling**
- **Mục tiêu cho người Vibe-Code:** Biết cách không để người dùng chờ xoay vòng 5 giây chỉ vì server đang bận gửi email hay xuất file PDF — đồng thời biết cách tách side-effects bằng **Events/Listeners** để nghiệp vụ chính luôn gọn gàng.

---

## 1. Khi nào phải tách khỏi luồng HTTP đồng bộ (Sync → Async)?

Một HTTP API chuẩn doanh nghiệp nên phản hồi trong **< 200ms**. Nếu bạn nhét các việc sau vào ngay trong luồng HTTP, server sẽ nghẽn worker và người dùng bấm nút bị đơ:
- Gửi Email / SMS / Push Notification / Slack Alert.
- Xuất báo cáo Excel / PDF lớn, xử lý ảnh / video.
- Gọi Webhook hoặc đồng bộ dữ liệu sang hệ thống bên thứ 3 (ERP, CRM, kho vận).

![Sơ đồ luồng bất đồng bộ với Events, Listeners, Redis Queue Broker và Worker trong Laravel](./assets/bai06-async-queue-events.svg)

---

## 2. Bộ ba "Giảm tải & Tách ghép" của Laravel

### 2.1. Events & Listeners — Cắt đứt sự phụ thuộc rối rắm
Giả sử sau khi `CreateOrderAction` tạo đơn xong, sếp yêu cầu làm thêm 4 việc: gửi mail xác nhận, cộng điểm thành viên, bắn webhook sang kho, ghi audit log.
- **Cách làm bẩn (Coupled):** Nhét cả 4 service vào `CreateOrderAction` → file phình to, sửa điểm thưởng dễ làm gãy luồng tạo đơn!
- **Cách làm chuẩn Enterprise (Event-Driven):** `CreateOrderAction` chỉ làm đúng 1 việc cuối: **phát ra sự kiện `OrderCreated::dispatch($order)`**. Mỗi hệ quả phụ là 1 Listener độc lập lắng nghe sự kiện đó!

### 2.2. Queues & Jobs — Đẩy việc nặng ra hậu trường
Khi Listener hoặc Job implement interface `ShouldQueue`:
1. HTTP Request chỉ mất **~2ms** đẩy một bản tin nhẹ (chứa `$order->id`, KHÔNG lưu nguyên object nặng) vào **Queue Broker** (Redis / Database).
2. API trả `201 Created` ngay lập tức cho người dùng!
3. Tiến trình **Queue Worker** (`php artisan queue:work` hoặc **Laravel Horizon** với Redis) chạy ngầm sẽ bốc Job ra xử lý, có tự động retry khi mạng chập chờn và đẩy vào bảng `failed_jobs` nếu lỗi quá số lần cho phép.

```php
// app/Jobs/SendOrderConfirmationJob.php — Job chuẩn doanh nghiệp
class SendOrderConfirmationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public array $backoff = [10, 60, 300]; // Retry giãn cách 10s -> 1m -> 5m

    public function __construct(
        public readonly int $orderId
    ) {}

    public function handle(): void
    {
        $order = Order::with('user', 'items')->find($this->orderId);
        if (! $order) return;

        Mail::to($order->user)->send(new OrderConfirmedMail($order));
    }
}
```

> **Cái bẫy Transaction + Queue kinh điển (AI cực hay quên!):**
> Nếu bạn gọi `SendOrderConfirmationJob::dispatch($order->id)` **bên trong** `DB::transaction(...)`, Queue Worker có thể chạy *trước khi* transaction kịp `COMMIT` → Worker tìm `$orderId` không thấy và báo lỗi!
> **Cách sửa chuẩn Laravel:** Luôn gắn `->afterCommit()` (VD: `SendOrderConfirmationJob::dispatch($order->id)->afterCommit()`) hoặc khai báo `implements ShouldQueueAfterCommit`!

### 2.3. Task Scheduling — Cronjob gọn gàng trong 1 chỗ
Thay vì SSH vào server cài 15 dòng `crontab` lộn xộn khó quản lý, Laravel chỉ cần đúng **1 cron duy nhất** chạy mỗi phút (`php artisan schedule:run`), còn toàn bộ lịch trình nghiệp vụ nằm gọn trong code (`routes/console.php`):

```php
// routes/console.php
Schedule::command('orders:cancel-expired')
    ->everyFiveMinutes()
    ->withoutOverlapping()
    ->onOneServer(); // Chuẩn doanh nghiệp khi chạy nhiều server (multi-node)!
```

---

## 3. Mẫu Prompt Vibe-Code chuẩn cho Bài 6

```text
Sau khi CreateOrderAction lưu đơn thành công trong DB::transaction:
- Phát sự kiện OrderCreated($order->id) kèm ->afterCommit().
- Tạo 2 Queued Listener (implement ShouldQueue): SendOrderConfirmationMail và SyncOrderToWarehouse (cấu hình $tries = 3, $backoff = [10, 60, 180], xử lý idempotent tránh gửi trùng).
- Trong routes/console.php, thêm schedule chạy mỗi 10 phút hủy đơn quá hạn thanh toán 30 phút (có withoutOverlapping và onOneServer).
```

---

## 4. Tình huống Tự kiểm tra

<details>
<summary>Tình huống 1: Tại sao nên gắn <code>->onOneServer()</code> và <code>->withoutOverlapping()</code> vào Scheduled Task ở hệ thống doanh nghiệp?</summary>

- `withoutOverlapping()`: Nếu tác vụ chạy mất 7 phút nhưng lịch cứ 5 phút lại chạy tiếp, nó ngăn 2 tiến trình chạy đè lên nhau gây trùng dữ liệu.
- `onOneServer()`: Khi deploy trên 2+ web server sau Load Balancer, nó dùng Distributed Lock (Redis) đảm bảo tác vụ chỉ chạy trên **đúng 1 server** thay vì gửi email trùng 2 lần!

</details>

<details>
<summary>Tình huống 2: Job gửi webhook sang đối tác chạy đến 90% thì timeout nên Laravel tự retry lần 2. Bạn cần nhắc AI điều gì về thiết kế Job?</summary>

Nhắc AI thiết kế Job có tính **Idempotent (lũy đẳng)**: dù Job có chạy lại 2–3 lần thì cũng không tạo trùng bản ghi hoặc trừ tiền 2 lần (bằng cách kiểm tra trạng thái đã xử lý trước khi chạy, hoặc gửi kèm `Idempotency-Key` / `order->uuid`).

</details>

---

## 5. Checklist hoàn thành Bài 6

- [ ] Phân biệt được việc gì phải chạy Sync (trong HTTP) vs Async (đẩy ra Queue).
- [ ] Hiểu vai trò của **Events/Listeners** trong việc giữ cho Action/Service sạch sẽ.
- [ ] Nhớ cái bẫy `afterCommit()` khi dispatch Job/Event từ bên trong `DB::transaction()`.
- [ ] Biết dùng `routes/console.php` với `withoutOverlapping()` và `onOneServer()`.
