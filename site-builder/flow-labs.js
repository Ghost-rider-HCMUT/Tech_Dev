/**
 * Interactive Live Flow Simulator Engine for all 8 Laravel Architecture Academy Lessons.
 * Zero external dependencies — works 100% online (GitHub Pages / PWA) & offline (file://).
 */
(function () {
  const LABS = {
    'bai-01': {
      title: 'Mô phỏng Request Lifecycle: Đường đi từ public/index.php → JSON Response',
      subtitle: 'Quan sát trực quan 1 HTTP Request đi xuyên qua các chốt chặn Laravel 11/12+ và nơi trả về mã lỗi 401 / 422 / 201.',
      scenarios: [
        {
          id: 'happy',
          label: '✅ Kịch bản 1: POST /api/v1/orders thành công (201 Created)',
          nodes: [
            { id: 'client', x: 85, y: 115, title: 'Client App', sub: 'POST /api/v1/orders', color: 'blue' },
            { id: 'boot', x: 265, y: 115, title: 'bootstrap/app', sub: 'Providers Booted', color: 'violet' },
            { id: 'mw', x: 450, y: 115, title: 'Middleware', sub: 'CORS·Throttle·Auth', color: 'amber' },
            { id: 'router', x: 635, y: 115, title: 'Router + Req', sub: 'FormRequest Valid', color: 'rose' },
            { id: 'action', x: 815, y: 115, title: 'Ctrl → Action', sub: 'DB + Resource 201', color: 'emerald' },
          ],
          steps: [
            {
              from: 'client', to: 'boot', color: 'blue', label: '1. HTTP POST',
              badge: 'CHẶNG 1 / 5 · ENTRY POINT',
              headline: 'Web Server chuyển request vào public/index.php → bootstrap/app.php',
              detail: 'Composer autoload nạp class và Laravel khởi động toàn bộ Service Providers (Database, Routing, Auth, Validation).',
              telemetry: 'POST /api/v1/orders | ENTRY: public/index.php → bootstrap/app.php',
            },
            {
              from: 'boot', to: 'mw', color: 'amber', label: '2. Auth + Throttle',
              badge: 'CHẶNG 2 / 5 · MIDDLEWARE ONION',
              headline: 'Middleware kiểm tra Bearer Token (Sanctum) & giới hạn tần suất',
              detail: 'Token hợp lệ và chưa vượt quá 60 req/phút → request được phép đi sâu vào lớp tiếp theo.',
              telemetry: 'MIDDLEWARE: auth:sanctum [PASS] | throttle:api [12/60]',
            },
            {
              from: 'mw', to: 'router', color: 'rose', label: '3. Validate Payload',
              badge: 'CHẶNG 3 / 5 · ROUTER & FORM REQUEST',
              headline: 'Router khớp OrderController@store và chạy StoreOrderRequest',
              detail: 'Toàn bộ rules (shipping_address, items[].product_id, quantity) đều hợp lệ trước khi mở cửa Controller.',
              telemetry: 'ROUTE: orders.store | VALIDATION: StoreOrderRequest [PASSED]',
            },
            {
              from: 'router', to: 'action', color: 'emerald', label: '4. N-Layer Execute',
              badge: 'CHẶNG 4 / 5 · BUSINESS & DATA',
              headline: 'Thin Controller gọi CreateOrderAction → lưu DB & trả OrderResource',
              detail: 'Action bọc DB::transaction trừ kho, tạo đơn, bắn Event OrderCreated và trả về JSON đã che cột nhạy cảm.',
              telemetry: 'ACTION: CreateOrderAction | SQL: 3 queries | STATUS: 201 Created',
            },
            {
              from: 'action', to: 'client', color: 'blue', label: '5. JSON 201 ◀',
              badge: 'CHẶNG 5 / 5 · RESPONSE RETURN',
              headline: 'Response đi ngược qua Middleware (gắn header bảo mật) về Client',
              detail: 'Toàn bộ vòng đời hoàn tất chỉ trong ~38ms với mã 201 Created chuẩn RESTful.',
              telemetry: 'HTTP/1.1 201 Created | Content-Type: application/json | 38ms',
            },
          ],
        },
        {
          id: 'fail422',
          label: '⛔ Kịch bản 2: Payload rỗng bị chặn ngay tại chốt 422 (Fail-Fast)',
          nodes: [
            { id: 'client', x: 95, y: 115, title: 'Client App', sub: 'items: [] (Lỗi)', color: 'rose' },
            { id: 'mw', x: 325, y: 115, title: 'Middleware', sub: 'auth:sanctum ✓', color: 'amber' },
            { id: 'req', x: 565, y: 115, title: 'FormRequest', sub: 'Rule min:1 FAIL', color: 'rose' },
            { id: 'ctrl', x: 795, y: 115, title: 'Controller', sub: 'KHÔNG BỊ GỌI', color: 'emerald' },
          ],
          steps: [
            {
              from: 'client', to: 'mw', color: 'amber', label: 'Token OK',
              badge: 'BƯỚC 1 / 3 · QUA AUTH',
              headline: 'User đã đăng nhập nên vượt qua chốt Middleware auth:sanctum',
              detail: 'Middleware chỉ kiểm tra danh tính (Authentication), chưa kiểm tra nội dung JSON body.',
              telemetry: 'AUTH: User #42 authenticated | NEXT: Router dispatch',
            },
            {
              from: 'mw', to: 'req', color: 'rose', label: 'items: []',
              badge: 'BƯỚC 2 / 3 · FAIL-FAST TẠI FORM REQUEST',
              headline: 'StoreOrderRequest phát hiện items rỗng → ném ValidationException',
              detail: 'Request lập tức bị chặn đứng! OrderController và OrderService không bao giờ bị gọi tới.',
              telemetry: 'VALIDATION FAILED: items must have at least 1 item',
            },
            {
              from: 'req', to: 'client', color: 'rose', label: 'HTTP 422 ◀',
              badge: 'BƯỚC 3 / 3 · TRẢ JSON LỖI CHUẨN',
              headline: 'Laravel tự động trả 422 Unprocessable Entity kèm chi tiết từng field lỗi',
              detail: 'Nhờ hiểu Lifecycle, thấy 422 là bạn mở thẳng app/Http/Requests/StoreOrderRequest.php — không cần soi Controller hay DB!',
              telemetry: 'HTTP/1.1 422 Unprocessable Entity | DB QUERIES: 0',
            },
          ],
        },
      ],
    },

    'bai-02': {
      title: 'Mô phỏng Service Container (IoC): Auto-wiring DI & Interface Swap',
      subtitle: 'Xem cách Laravel tự động tiêm phụ thuộc qua Constructor và hoán đổi VnPayGateway ↔ FakeGateway chỉ với 1 dòng cấu hình.',
      scenarios: [
        {
          id: 'autowire',
          label: '🔌 Luồng 1: Auto-wiring & Interface Binding trên Production',
          nodes: [
            { id: 'prov', x: 95, y: 115, title: 'AppServiceProvider', sub: 'register() bind', color: 'violet' },
            { id: 'ioc', x: 330, y: 115, title: 'Service Container', sub: 'Reflection IoC', color: 'rose' },
            { id: 'vnpay', x: 570, y: 115, title: 'VnPayGateway', sub: 'Implements Contract', color: 'amber' },
            { id: 'svc', x: 800, y: 115, title: 'CheckoutService', sub: '__construct(Interface)', color: 'emerald' },
          ],
          steps: [
            {
              from: 'prov', to: 'ioc', color: 'violet', label: 'bind(Interface)',
              badge: 'BƯỚC 1 / 3 · ĐĂNG KÝ BINDING',
              headline: 'AppServiceProvider::register() dạy Container ghép PaymentGatewayInterface → VnPayGateway',
              detail: 'Chỉ cần đăng ký đúng 1 lần duy nhất cho các tích hợp bên thứ 3 dễ thay đổi.',
              telemetry: '$this->app->bind(PaymentGatewayInterface::class, VnPayGateway::class);',
            },
            {
              from: 'ioc', to: 'vnpay', color: 'amber', label: 'Resolve Object',
              badge: 'BƯỚC 2 / 3 · TỰ KHỞI TẠO ĐỆ QUY',
              headline: 'Khi Router cần CheckoutService, Container tự khởi tạo VnPayGateway (kèm config)',
              detail: 'Không có bất kỳ câu lệnh `new VnPayGateway()` nào rải rác trong Controller hay Service.',
              telemetry: 'CONTAINER: Resolved VnPayGateway with config("services.vnpay")',
            },
            {
              from: 'vnpay', to: 'svc', color: 'emerald', label: 'Inject vào __construct',
              badge: 'BƯỚC 3 / 3 · TIÊM PHỤ THUỘC HOÀN TẤT',
              headline: 'CheckoutService nhận sẵn cổng thanh toán và chỉ gọi $this->gateway->charge($order)',
              detail: 'Mai này sếp muốn đổi sang Stripe? Chỉ đổi đúng 1 dòng trong AppServiceProvider, CheckoutService giữ nguyên 100%!',
              telemetry: 'DI COMPLETE | COUPLING: Loose (Interface-based)',
            },
          ],
        },
        {
          id: 'facade-fake',
          label: '🧪 Luồng 2: Facade & Test Fake (Mail::fake / Http::fake)',
          nodes: [
            { id: 'test', x: 95, y: 115, title: 'Feature Test', sub: 'Mail::fake()', color: 'blue' },
            { id: 'ioc', x: 335, y: 115, title: 'Service Container', sub: 'Swap → MailFake', color: 'rose' },
            { id: 'action', x: 575, y: 115, title: 'OrderAction', sub: 'Mail::to()->send()', color: 'emerald' },
            { id: 'assert', x: 805, y: 115, title: 'Assertion ✓', sub: 'assertSent(1)', color: 'amber' },
          ],
          steps: [
            {
              from: 'test', to: 'ioc', color: 'blue', label: 'Mail::fake()',
              badge: 'BƯỚC 1 / 3 · HOÁN ĐỔI TRONG CONTAINER',
              headline: 'Mail::fake() thay thế Mailer thật trong Container bằng MailFake lưu trong RAM',
              detail: 'Đây là lý do Facade không phải "Static bẩn": nó ủy quyền vào Container nên thay thế cực dễ khi test.',
              telemetry: 'CONTAINER SWAP: mailer -> Illuminate\\Support\\Testing\\Fakes\\MailFake',
            },
            {
              from: 'ioc', to: 'action', color: 'emerald', label: 'Chạy nghiệp vụ thật',
              badge: 'BƯỚC 2 / 3 · KHÔNG GỬI EMAIL THẬT RA NGOÀI',
              headline: 'Action gọi Mail::to($user)->send(...) nhưng không hề kết nối SMTP thật',
              detail: 'Bài test chạy siêu tốc trong 15ms và không bao giờ gửi nhầm email rác cho khách hàng.',
              telemetry: 'SMTP NETWORK CALLS: 0 | CAPTURED IN MEMORY: OrderConfirmedMail',
            },
            {
              from: 'action', to: 'assert', color: 'amber', label: 'assertQueued / Sent',
              badge: 'BƯỚC 3 / 3 · XÁC MINH TỰ ĐỘNG',
              headline: 'Test khẳng định đúng loại Email đã gửi tới đúng địa chỉ khách hàng',
              detail: 'Tương tự áp dụng cho Queue::fake(), Event::fake(), Http::fake() và Storage::fake().',
              telemetry: 'PASS: Mail::assertSent(OrderConfirmedMail::class, 1)',
            },
          ],
        },
      ],
    },

    'bai-03': {
      title: 'Mô phỏng Tầng Entry & Guard: Chặn Spam, Model Binding & Chống Mass Assignment',
      subtitle: 'Theo dõi cách tầng ngoài bảo vệ Controller khỏi tấn công Brute-Force và dữ liệu giả mạo `"is_admin": true`.',
      scenarios: [
        {
          id: 'mass-assign',
          label: '🛡️ Kịch bản 1: Hacker chèn "status":"paid" bị FormRequest lọc sạch',
          nodes: [
            { id: 'hacker', x: 95, y: 115, title: 'Malicious JSON', sub: '+ "status":"paid"', color: 'rose' },
            { id: 'mw', x: 325, y: 115, title: 'Throttle + Auth', sub: 'Sanctum OK', color: 'amber' },
            { id: 'req', x: 565, y: 115, title: 'StoreOrderRequest', sub: 'validated() Strip', color: 'blue' },
            { id: 'ctrl', x: 800, y: 115, title: 'OrderAction', sub: 'Chỉ nhận field sạch', color: 'emerald' },
          ],
          steps: [
            {
              from: 'hacker', to: 'mw', color: 'rose', label: 'Inject extra field',
              badge: 'BƯỚC 1 / 3 · PAYLOAD CHỨA TRƯỜNG LẠ',
              headline: 'Kẻ xấu gửi JSON hợp lệ nhưng lén nhét thêm "status": "paid" và "total_amount": 0',
              detail: 'Nếu AI viết Order::create($request->all()), hacker sẽ mua hàng giá 0 đồng thành công!',
              telemetry: 'BODY: {"shipping_address":"Q1","items":[...],"status":"paid","total_amount":0}',
            },
            {
              from: 'mw', to: 'req', color: 'blue', label: 'rules() Whitelist',
              badge: 'BƯỚC 2 / 3 · LỌC CHẶT QUA FORM REQUEST',
              headline: 'StoreOrderRequest chỉ khai báo rules cho shipping_address và items[]',
              detail: 'Mọi trường không nằm trong rules() sẽ bị method $request->validated() gạt bỏ hoàn toàn.',
              telemetry: 'STRIPPED FIELDS: ["status", "total_amount"] | SAFE PAYLOAD READY',
            },
            {
              from: 'req', to: 'ctrl', color: 'emerald', label: '$request->validated()',
              badge: 'BƯỚC 3 / 3 · NGHIỆP VỤ AN TOÀN TUYỆT ĐỐI',
              headline: 'Action tự tính total_amount từ bảng products và ép status = OrderStatus::Pending',
              detail: 'Dữ liệu nhạy cảm luôn do Server tính toán — không bao giờ tin giá tiền từ Client gửi lên.',
              telemetry: 'ORDER CREATED: status=pending | total=calculated_by_server ✓',
            },
          ],
        },
        {
          id: 'binding',
          label: '🔗 Kịch bản 2: Route Model Binding bằng UUID chống đoán ID',
          nodes: [
            { id: 'req', x: 95, y: 115, title: 'GET /orders/{uuid}', sub: '9b1deb4d-...', color: 'blue' },
            { id: 'bind', x: 340, y: 115, title: 'Implicit Binding', sub: 'WHERE uuid = ?', color: 'violet' },
            { id: 'pol', x: 580, y: 115, title: 'OrderPolicy::view', sub: 'user_id === auth?', color: 'amber' },
            { id: 'res', x: 805, y: 115, title: 'OrderResource', sub: '200 OK / 403 / 404', color: 'emerald' },
          ],
          steps: [
            {
              from: 'req', to: 'bind', color: 'violet', label: '{order:uuid}',
              badge: 'BƯỚC 1 / 3 · TÌM BẢN GHI BẰNG UUID',
              headline: 'Route khai báo {order:uuid} ngăn đối thủ dò số lượng đơn hàng (1, 2, 3...)',
              detail: 'Nếu UUID không tồn tại, Laravel tự trả 404 JSON mà Controller không phải viết 1 dòng if (!$order) nào.',
              telemetry: 'SQL: SELECT * FROM orders WHERE uuid = ? LIMIT 1',
            },
            {
              from: 'bind', to: 'pol', color: 'amber', label: 'Gate::authorize',
              badge: 'BƯỚC 2 / 3 · CHỐNG LỖI IDOR',
              headline: 'OrderPolicy kiểm tra user hiện tại có đúng là chủ đơn hàng này không',
              detail: 'Nếu User B cố mở UUID đơn của User A → trả ngay 403 Forbidden!',
              telemetry: 'POLICY: OrderPolicy@view -> $user->id === $order->user_id',
            },
            {
              from: 'pol', to: 'res', color: 'emerald', label: 'JSON Safe Output',
              badge: 'BƯỚC 3 / 3 · TRẢ VỀ RESOURCE',
              headline: 'Chỉ khi vừa tồn tại (404✓) vừa đúng chủ (403✓) mới trả JSON qua OrderResource',
              detail: 'Code Controller chỉ còn đúng 3 dòng siêu sạch!',
              telemetry: 'HTTP 200 OK | CONTROLLER LINES: 3 | IDOR PROTECTED ✓',
            },
          ],
        },
      ],
    },

    'bai-04': {
      title: 'Mô phỏng Luồng N-Layer: Thin Controller → Policy → Action → Resource',
      subtitle: 'Quan sát cách 4 tầng phối hợp nhịp nhàng khi tạo & hủy đơn hàng mà không tầng nào giẫm chân lên nhiệm vụ của tầng kia.',
      scenarios: [
        {
          id: 'nlayer-cancel',
          label: '🏛️ Luồng chuẩn 4 tầng: Hủy đơn hàng (POST /api/v1/orders/{uuid}/cancel)',
          nodes: [
            { id: 'entry', x: 85, y: 115, title: '1. Entry Layer', sub: 'CancelOrderRequest', color: 'blue' },
            { id: 'ctrl', x: 270, y: 115, title: '2. Presentation', sub: 'Thin Controller', color: 'violet' },
            { id: 'action', x: 470, y: 115, title: '3. Business', sub: 'CancelOrderAction', color: 'rose' },
            { id: 'data', x: 665, y: 115, title: '4. Data Layer', sub: 'Order + Product DB', color: 'emerald' },
            { id: 'out', x: 830, y: 115, title: 'API Resource', sub: 'OrderResource 200', color: 'blue' },
          ],
          steps: [
            {
              from: 'entry', to: 'ctrl', color: 'blue', label: 'Validated reason',
              badge: 'TẦNG 1 → 2 · INPUT SẠCH',
              headline: 'CancelOrderRequest kiểm tra lý do hủy hợp lệ & truyền vào Single Action Controller',
              detail: 'Controller không cần bận tâm validation — chỉ nhận sẵn Order đã bind và lý do đã sạch.',
              telemetry: 'CancelOrderController::__invoke(CancelOrderRequest $req, Order $order)',
            },
            {
              from: 'ctrl', to: 'action', color: 'rose', label: 'Policy ✓ → execute()',
              badge: 'TẦNG 2 → 3 · PHÂN QUYỀN & ỦY QUYỀN',
              headline: 'Gate::authorize("cancel", $order) xác nhận đơn đang Pending và đúng chủ → gọi Action',
              detail: 'Controller chỉ gọi $this->cancelOrderAction->execute($order, $reason) — không truyền HTTP Request!',
              telemetry: 'POLICY: OrderPolicy@cancel [ALLOWED] → CancelOrderAction::execute()',
            },
            {
              from: 'action', to: 'data', color: 'emerald', label: 'DB::transaction()',
              badge: 'TẦNG 3 → 4 · NGHIỆP VỤ & ACID',
              headline: 'Action bọc Transaction: đổi status = Cancelled, hoàn tồn kho Product, bắn Event',
              detail: 'Tách biệt hoàn toàn khỏi HTTP nên có thể gọi lại chính CancelOrderAction này trong Cronjob hủy đơn quá hạn!',
              telemetry: 'TX: UPDATE orders SET status="cancelled" + INCREMENT products.stock',
            },
            {
              from: 'data', to: 'out', color: 'blue', label: 'OrderResource',
              badge: 'TẦNG 4 → 2 · CHUẨN HÓA ĐẦU RA',
              headline: 'Controller bọc Model kết quả vào OrderResource trả JSON chuẩn hóa cho Frontend',
              detail: 'Không lộ cột nội bộ, format ngày ISO-8601 thống nhất toàn hệ thống.',
              telemetry: 'HTTP 200 OK | {"data":{"id":"...","status":"cancelled"}}',
            },
          ],
        },
      ],
    },

    'bai-05': {
      title: 'Mô phỏng Tầng Data: N+1 Query vs Eager Loading & Race Condition Lock',
      subtitle: 'So sánh trực tiếp số lượng câu SQL khi quên `with()` và xem `lockForUpdate()` chặn bán âm kho như thế nào.',
      scenarios: [
        {
          id: 'nplus1',
          label: '🚀 Kịch bản 1: Diệt lỗi N+1 Query (101 Queries → 2 Queries)',
          nodes: [
            { id: 'api', x: 95, y: 115, title: 'GET /orders', sub: 'paginate(100)', color: 'blue' },
            { id: 'eloq', x: 335, y: 115, title: 'Eloquent Query', sub: '->with("user")', color: 'emerald' },
            { id: 'db', x: 580, y: 115, title: 'MySQL / PgSQL', sub: 'Indexed IN (...)', color: 'violet' },
            { id: 'res', x: 805, y: 115, title: 'OrderResource', sub: 'whenLoaded("user")', color: 'amber' },
          ],
          steps: [
            {
              from: 'api', to: 'eloq', color: 'blue', label: 'with("user:id,name")',
              badge: 'BƯỚC 1 / 3 · KHAI BÁO EAGER LOADING',
              headline: 'Yêu cầu tải trước quan hệ user và chỉ SELECT đúng cột id, name cần thiết',
              detail: 'Nếu quên with() và đã bật Model::shouldBeStrict(), Laravel báo lỗi ngay trên local để bạn sửa trước khi deploy.',
              telemetry: 'QUERY 1: SELECT * FROM orders ORDER BY id DESC LIMIT 100',
            },
            {
              from: 'eloq', to: 'db', color: 'emerald', label: '1 Query WHERE IN',
              badge: 'BƯỚC 2 / 3 · GOM TOÀN BỘ ID VÀO 1 CÂU SQL',
              headline: 'Eloquent tự gom 100 user_id và hỏi DB đúng 1 lần duy nhất thay vì 100 lần!',
              detail: 'Giảm 98% số lượng round-trip tới database — thời gian phản hồi từ ~850ms tụt xuống ~18ms.',
              telemetry: 'QUERY 2: SELECT id, name FROM users WHERE id IN (1, 4, 9, ...)',
            },
            {
              from: 'db', to: 'res', color: 'amber', label: 'Hydrate & Return',
              badge: 'BƯỚC 3 / 3 · RESOURCE AN TOÀN',
              headline: 'OrderResource đọc user đã nạp sẵn trong RAM qua whenLoaded() — 0 query phát sinh thêm',
              detail: 'Kết hợp paginate(20) + index cột (user_id, created_at) đảm bảo API chạy mượt kể cả khi bảng có hàng triệu dòng.',
              telemetry: 'TOTAL SQL: 2 queries | LATENCY: 18ms | MEMORY: LOW ✓',
            },
          ],
        },
        {
          id: 'lock',
          label: '🔒 Kịch bản 2: Chống bán âm kho bằng DB::transaction + lockForUpdate()',
          nodes: [
            { id: 'u1', x: 95, y: 78, title: 'Khách A', sub: 'Mua 1 (stock=1)', color: 'blue' },
            { id: 'u2', x: 95, y: 158, title: 'Khách B', sub: 'Mua 1 cùng ms!', color: 'rose' },
            { id: 'tx', x: 430, y: 115, title: 'DB::transaction', sub: 'SELECT ... FOR UPDATE', color: 'amber' },
            { id: 'row', x: 780, y: 115, title: 'Row Product #9', sub: 'stock: 1 → 0 (An toàn)', color: 'emerald' },
          ],
          steps: [
            {
              from: 'u1', to: 'tx', color: 'blue', label: 'Khách A khóa dòng',
              badge: 'BƯỚC 1 / 3 · PESSIMISTIC ROW LOCK',
              headline: 'Giao dịch Khách A vào trước, chạy lockForUpdate() giữ khóa độc quyền dòng Product #9',
              detail: 'Mọi giao dịch khác cố đọc dòng này bằng lockForUpdate() phải xếp hàng chờ.',
              telemetry: 'TX-A: BEGIN; SELECT * FROM products WHERE id=9 FOR UPDATE; (stock=1)',
            },
            {
              from: 'tx', to: 'row', color: 'emerald', label: 'Trừ kho & COMMIT',
              badge: 'BƯỚC 2 / 3 · KHÁCH A THÀNH CÔNG',
              headline: 'Khách A trừ stock = 0, lưu Order và COMMIT nhả khóa dòng',
              detail: 'Toàn bộ thao tác ghi 2 bảng được đảm bảo nguyên tử (ACID).',
              telemetry: 'TX-A: UPDATE products SET stock=0; INSERT orders; COMMIT ✓',
            },
            {
              from: 'u2', to: 'tx', color: 'rose', label: 'Khách B đọc stock=0',
              badge: 'BƯỚC 3 / 3 · CHẶN ĐỨNG BÁN ÂM KHO',
              headline: 'Khách B được giải phóng khóa, đọc thấy stock = 0 → ném InsufficientStockException (409)',
              detail: 'Tuyệt đối không bao giờ xảy ra tình trạng stock = -1 dù 100 người bấm mua cùng giây Flash Sale!',
              telemetry: 'TX-B: stock=0 < 1 → ROLLBACK | HTTP 409 Conflict (SAFE!)',
            },
          ],
        },
      ],
    },

    'bai-06': {
      title: 'Mô phỏng Luồng Bất đồng bộ: Sync HTTP + afterCommit() → Redis Queue Worker',
      subtitle: 'Hiểu tại sao API trả kết quả trong 45ms thay vì 4 giây, và vì sao `afterCommit()` cứu bạn khỏi lỗi "ModelNotFound" trong Queue.',
      scenarios: [
        {
          id: 'async-flow',
          label: '⚡ Luồng Async Chuẩn: Transaction COMMIT → Event → Redis → Worker',
          nodes: [
            { id: 'action', x: 90, y: 115, title: 'CreateOrderAction', sub: 'DB::transaction', color: 'blue' },
            { id: 'ev', x: 315, y: 115, title: 'OrderCreated', sub: 'afterCommit()', color: 'rose' },
            { id: 'redis', x: 550, y: 115, title: 'Redis Queue', sub: 'Push Job (~2ms)', color: 'amber' },
            { id: 'worker', x: 795, y: 115, title: 'Horizon Worker', sub: 'Mail + ERP Retry', color: 'emerald' },
          ],
          steps: [
            {
              from: 'action', to: 'ev', color: 'blue', label: 'COMMIT xong mới bắn',
              badge: 'BƯỚC 1 / 4 · AN TOÀN TRANSACTION',
              headline: 'DB::transaction COMMIT hoàn tất rồi mới kích hoạt Event OrderCreated',
              detail: 'Nhờ afterCommit(), nếu transaction lỗi và Rollback thì Email/Webhook sẽ KHÔNG bị bắn nhầm ra ngoài!',
              telemetry: 'DB COMMIT OK → Dispatching OrderCreated($order->id) [afterCommit]',
            },
            {
              from: 'ev', to: 'redis', color: 'amber', label: 'Đẩy 2 Jobs (~2ms)',
              badge: 'BƯỚC 2 / 4 · TRẢ HTTP 201 NGAY LẬP TỨC',
              headline: 'Listeners implement ShouldQueue chỉ đẩy payload nhỏ vào Redis rồi trả HTTP 201 ngay',
              detail: 'Người dùng thấy màn hình "Đặt hàng thành công" sau 45ms thay vì đợi 4 giây gửi SMTP + gọi ERP!',
              telemetry: 'REDIS LPUSH: SendOrderEmailJob, SyncWarehouseJob | HTTP: 201 (45ms)',
            },
            {
              from: 'redis', to: 'worker', color: 'emerald', label: 'Worker xử lý ngầm',
              badge: 'BƯỚC 3 / 4 · XỬ LÝ NỀN & TỰ RETRY',
              headline: 'Queue Worker lấy Job ra gửi Email và bắn Webhook ERP với cơ chế Backoff [10s, 60s, 300s]',
              detail: 'Nếu server đối tác đang bảo trì 30 giây, Worker tự thử lại an toàn mà không làm mất đơn hàng nào.',
              telemetry: 'WORKER: Attempt 1/3 | Idempotency-Key: order-uuid-9b1d',
            },
            {
              from: 'worker', to: 'redis', color: 'emerald', label: 'ACK Done ✓',
              badge: 'BƯỚC 4 / 4 · HOÀN TẤT BỀN BỈ',
              headline: 'Job thành công được xóa khỏi hàng đợi; nếu quá 3 lần lỗi sẽ lưu vào bảng failed_jobs',
              detail: 'Kỹ sư vận hành chỉ cần sửa sự cố đối tác rồi chạy `php artisan queue:retry all` để chạy lại không mất 1 dữ liệu nào.',
              telemetry: 'JOB STATUS: PROCESSED | FAILED_JOBS: 0 | USER EXPERIENCE: INSTANT',
            },
          ],
        },
      ],
    },

    'bai-07': {
      title: 'Mô phỏng Cache-Aside & Centralized Exception Handling (bootstrap/app.php)',
      subtitle: 'Xem vòng đời Cache Hit/Miss + Invalidation khi dữ liệu đổi, và luồng gom Exception về chuẩn JSON thống nhất.',
      scenarios: [
        {
          id: 'cache',
          label: '⚡ Kịch bản 1: Cache-Aside (Hit 2ms vs Miss → DB → Forget khi Update)',
          nodes: [
            { id: 'req', x: 95, y: 115, title: 'GET /categories', sub: 'High Read Traffic', color: 'blue' },
            { id: 'redis', x: 335, y: 115, title: 'Redis Cache', sub: 'catalog:active', color: 'amber' },
            { id: 'db', x: 580, y: 115, title: 'Database', sub: 'Query khi Miss', color: 'violet' },
            { id: 'inv', x: 805, y: 115, title: 'Admin Update', sub: 'Cache::forget()', color: 'emerald' },
          ],
          steps: [
            {
              from: 'req', to: 'redis', color: 'blue', label: 'Cache::remember',
              badge: 'BƯỚC 1 / 3 · KIỂM TRA REDIS TRƯỚC',
              headline: 'Request tìm key "catalog:categories:active" trong Redis (mất ~2ms)',
              detail: 'Nếu Cache HIT → trả ngay về cho Client mà không hề đụng tới Database!',
              telemetry: 'REDIS GET catalog:categories:active → MISS (Cold Start)',
            },
            {
              from: 'redis', to: 'db', color: 'violet', label: 'Query & Lưu TTL 10m',
              badge: 'BƯỚC 2 / 3 · NẠP CACHE TỰ ĐỘNG',
              headline: 'Khi Cache MISS, Laravel chạy callback query DB rồi lưu kết quả vào Redis trong 10 phút',
              detail: '10,000 request tiếp theo trong 10 phút sẽ ăn Cache HIT 100% — giảm tải DB gấp 100 lần.',
              telemetry: 'SQL EXECUTED ONCE → REDIS SETEX catalog:categories:active 600',
            },
            {
              from: 'inv', to: 'redis', color: 'emerald', label: 'Cache::forget()',
              badge: 'BƯỚC 3 / 3 · XÓA CACHE KHI DỮ LIỆU ĐỔI',
              headline: 'Ngay khi Admin cập nhật danh mục, Action gọi Cache::forget() để tránh hiển thị dữ liệu cũ',
              detail: 'Luôn kiểm tra AI có viết bước invalidation đi kèm với Cache::remember hay không!',
              telemetry: 'ADMIN SAVED → REDIS DEL catalog:categories:active ✓',
            },
          ],
        },
        {
          id: 'exc',
          label: '🚨 Kịch bản 2: Centralized Exception Rendering tại bootstrap/app.php',
          nodes: [
            { id: 'act', x: 95, y: 115, title: 'CreateOrderAction', sub: 'throw DomainEx', color: 'rose' },
            { id: 'boot', x: 345, y: 115, title: 'bootstrap/app.php', sub: 'withExceptions()', color: 'violet' },
            { id: 'log', x: 590, y: 115, title: 'laravel.log', sub: 'Structured Context', color: 'amber' },
            { id: 'json', x: 805, y: 115, title: 'Client JSON', sub: '409 Clean Error', color: 'emerald' },
          ],
          steps: [
            {
              from: 'act', to: 'boot', color: 'rose', label: 'throw StockException',
              badge: 'BƯỚC 1 / 3 · NÉM DOMAIN EXCEPTION SẠCH',
              headline: 'Action chỉ ném InsufficientStockException — không cần try/catch lồng nhau trong Controller',
              detail: 'Giữ cho cả Controller và Action sạch bóng, đọc tuyến tính từ trên xuống dưới.',
              telemetry: 'THROW: App\\Exceptions\\InsufficientStockException',
            },
            {
              from: 'boot', to: 'log', color: 'amber', label: 'Log (No PII)',
              badge: 'BƯỚC 2 / 3 · GHI LOG AN TOÀN',
              headline: 'Hệ thống ghi log có cấu trúc (order_id, product_id) vào storage/logs/laravel.log',
              detail: 'Trên Production (APP_DEBUG=false), tuyệt đối không trả Stack Trace hay câu SQL ra ngoài trình duyệt.',
              telemetry: 'LOG [warning]: Insufficient stock {"product_id":9,"requested":2}',
            },
            {
              from: 'boot', to: 'json', color: 'emerald', label: 'HTTP 409 JSON',
              badge: 'BƯỚC 3 / 3 · FORMAT LỖI THỐNG NHẤT',
              headline: 'bootstrap/app.php chuyển đổi thành JSON chuẩn {error, message} trả cho Frontend/Mobile',
              detail: 'Frontend chỉ cần bắt đúng mã error = "INSUFFICIENT_STOCK" để hiện thông báo đẹp mắt.',
              telemetry: 'HTTP 409 | {"error":"INSUFFICIENT_STOCK","message":"Sản phẩm hết hàng"}',
            },
          ],
        },
      ],
    },

    'bai-08': {
      title: 'Mô phỏng Vòng lặp Vibe-Code Doanh nghiệp: AGENTS.md → Reverse Trace → Feature Test',
      subtitle: 'Quy trình thực chiến giúp bạn điều phối AI xây dựng hệ thống Laravel lớn mà không bao giờ bị mất kiểm soát.',
      scenarios: [
        {
          id: 'vibeloop',
          label: '🤖 Vòng lặp 5 bước: Từ AGENTS.md đến php artisan test PASS 100%',
          nodes: [
            { id: 'rules', x: 85, y: 115, title: '1. AGENTS.md', sub: 'Luật N-Layer', color: 'rose' },
            { id: 'ai', x: 270, y: 115, title: '2. AI Generate', sub: 'Đủ 4 tầng + Test', color: 'blue' },
            { id: 'trace', x: 460, y: 115, title: '3. Reverse Trace', sub: 'Soi Checklist 12', color: 'violet' },
            { id: 'test', x: 650, y: 115, title: '4. artisan test', sub: 'RefreshDatabase', color: 'amber' },
            { id: 'ship', x: 825, y: 115, title: '5. Clean Ship', sub: '0 Regression ✓', color: 'emerald' },
          ],
          steps: [
            {
              from: 'rules', to: 'ai', color: 'rose', label: 'Context chuẩn',
              badge: 'BƯỚC 1 / 4 · KHÓA KIẾN TRÚC NGAY TỪ ĐẦU',
              headline: 'AI đọc AGENTS.md → tự động tuân thủ Laravel 12, Thin Controller, FormRequest, Policy, Action',
              detail: 'Bạn không phải nhắc đi nhắc lại quy chuẩn trong từng câu chat nữa.',
              telemetry: 'LOADED: AGENTS.md | MODE: Strict 4-Layer Enterprise Laravel',
            },
            {
              from: 'ai', to: 'trace', color: 'blue', label: 'Gen Code + Test',
              badge: 'BƯỚC 2 / 4 · ĐỌC NGƯỢC 2 PHÚT (REVERSE TRACING)',
              headline: 'Bạn dò nhanh: Route → FormRequest → Policy → Controller → Action → Model → Resource',
              detail: 'Dùng `php artisan route:list` và `model:show` kiểm tra cấu trúc sinh ra có thừa/thiếu gì không.',
              telemetry: 'AUDIT: Controller=14 lines | $fillable=OK | with()=OK | env()=0',
            },
            {
              from: 'trace', to: 'test', color: 'amber', label: 'php artisan test',
              badge: 'BƯỚC 3 / 4 · CHẠY LƯỚI AN TOÀN FEATURE TESTS',
              headline: 'Chạy toàn bộ Feature Tests kiểm chứng cả tính năng mới lẫn toàn bộ tính năng cũ',
              detail: 'Nếu bất kỳ test nào đỏ (403/422/N+1 Strict Exception), gửi log lỗi cho AI sửa ngay lập tức.',
              telemetry: 'TESTS: 18 passed (46 assertions) | Duration: 1.42s',
            },
            {
              from: 'test', to: 'ship', color: 'emerald', label: 'Git Commit ✓',
              badge: 'BƯỚC 4 / 4 · HOÀN THÀNH CHUẨN DOANH NGHIỆP',
              headline: 'Code sạch kiến trúc, có test bảo vệ hồi quy — sẵn sàng phát triển tính năng tiếp theo!',
              detail: 'Càng nhiều tính năng, bộ Feature Test càng dày → bạn vibe code càng nhanh và càng tự tin.',
              telemetry: 'STATUS: PRODUCTION-READY | ARCHITECTURE DRIFT: 0%',
            },
          ],
        },
      ],
    },
  };

  const PALETTE = {
    blue: { fill: '#172554', stroke: '#38bdf8', text: '#7dd3fc', dot: '#38bdf8' },
    emerald: { fill: '#064e3b', stroke: '#34d399', text: '#6ee7b7', dot: '#34d399' },
    amber: { fill: '#451a03', stroke: '#fbbf24', text: '#fde68a', dot: '#fbbf24' },
    rose: { fill: '#4c0519', stroke: '#fb7185', text: '#fda4af', dot: '#fb7185' },
    violet: { fill: '#2e1065', stroke: '#a78bfa', text: '#ddd6fe', dot: '#a78bfa' },
  };

  function mountFlowLab() {
    const container = document.getElementById('interactiveFlowLab');
    if (!container) return;
    const lessonId = document.body.dataset.lessonId;
    const config = LABS[lessonId];
    if (!config) return;

    let scenarioIdx = 0;
    let stepIdx = 0;
    let isPlaying = true;
    let isFit = false;
    let timer = null;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) isPlaying = false;

    function render() {
      const prevStage = container.querySelector('.fl-stage');
      const savedScrollLeft = prevStage ? prevStage.scrollLeft : 0;

      const sc = config.scenarios[scenarioIdx];
      const st = sc.steps[stepIdx];
      const nodeMap = new Map(sc.nodes.map((n) => [n.id, n]));
      const fromNode = nodeMap.get(st.from);
      const toNode = nodeMap.get(st.to);
      const stepPalette = PALETTE[st.color] || PALETTE.rose;

      const edgeKeys = new Set();
      const bgEdges = [];
      sc.steps.forEach((s) => {
        const key = `${s.from}->${s.to}`;
        if (edgeKeys.has(key)) return;
        edgeKeys.add(key);
        const a = nodeMap.get(s.from);
        const b = nodeMap.get(s.to);
        if (!a || !b) return;
        bgEdges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#334155" stroke-width="2" stroke-dasharray="5,5" />`);
      });

      const dx = toNode.x - fromNode.x;
      const dy = toNode.y - fromNode.y;
      const mx = (fromNode.x + toNode.x) / 2;
      const my = (fromNode.y + toNode.y) / 2 + (dx < 0 ? -48 : dy === 0 ? -24 : 0);
      const pathD = `M ${fromNode.x} ${fromNode.y} Q ${mx} ${my} ${toNode.x} ${toNode.y}`;
      const labelX = (fromNode.x + 2 * mx + toNode.x) / 4;
      const labelY = (fromNode.y + 2 * my + toNode.y) / 4 - 12;

      const nodesSvg = sc.nodes
        .map((n) => {
          const p = PALETTE[n.color] || PALETTE.blue;
          const isActive = n.id === st.from || n.id === st.to;
          const isTarget = n.id === st.to;
          const glowFilter = isActive ? ` filter="url(#flGlow)"` : '';
          const strokeW = isActive ? 2.6 : 1.5;
          const ring = isTarget && !reducedMotion
            ? `<rect x="${n.x - 74}" y="${n.y - 34}" width="148" height="68" rx="14" fill="none" stroke="${p.stroke}" stroke-width="2" opacity="0.65">
                 <animate attributeName="opacity" values="0.75;0.1;0.75" dur="1.4s" repeatCount="indefinite" />
               </rect>`
            : '';
          return `
            <g class="fl-node ${isActive ? 'is-active' : ''}">
              ${ring}
              <rect x="${n.x - 68}" y="${n.y - 28}" width="136" height="56" rx="11" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${strokeW}"${glowFilter} />
              <text x="${n.x}" y="${n.y - 4}" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Inter, Segoe UI, sans-serif">${n.title}</text>
              <text x="${n.x}" y="${n.y + 15}" text-anchor="middle" fill="${p.text}" font-size="10.5" font-weight="600" font-family="Inter, Segoe UI, sans-serif">${n.sub}</text>
            </g>`;
        })
        .join('');

      const packetAnim = reducedMotion
        ? ''
        : `
          <circle r="7.5" fill="${stepPalette.dot}" opacity="0.28">
            <animateMotion dur="1.45s" repeatCount="indefinite" path="${pathD}" />
          </circle>
          <circle r="4.5" fill="#ffffff" stroke="${stepPalette.dot}" stroke-width="2.2">
            <animateMotion dur="1.45s" repeatCount="indefinite" path="${pathD}" />
          </circle>`;

      const scenarioTabs = config.scenarios.length > 1
        ? `<div class="fl-scenarios">
            ${config.scenarios
              .map(
                (item, idx) =>
                  `<button type="button" class="fl-tab ${idx === scenarioIdx ? 'active' : ''}" data-fl-scenario="${idx}">${item.label}</button>`
              )
              .join('')}
          </div>`
        : '';

      const stepPills = sc.steps
        .map(
          (_, idx) =>
            `<button type="button" class="fl-step-dot ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}" data-fl-step="${idx}" aria-label="Bước ${idx + 1}">${idx + 1}</button>`
        )
        .join('');

      container.innerHTML = `
        <div class="fl-card${isFit ? ' is-fit' : ''}">
          <div class="fl-header">
            <div>
              <h3 class="fl-title">${config.title}</h3>
              <p class="fl-sub">${config.subtitle}</p>
            </div>
            <div class="fl-controls">
              <button type="button" class="fl-ctrl-btn fl-fit-btn" data-fl-fit aria-pressed="${isFit}">${isFit ? 'Phóng to' : 'Toàn cảnh'}</button>
              <button type="button" class="fl-ctrl-btn" data-fl-prev title="Bước trước" aria-label="Bước trước">←</button>
              <button type="button" class="fl-ctrl-btn primary" data-fl-play>${isPlaying ? 'Tạm dừng' : 'Chạy tự động'}</button>
              <button type="button" class="fl-ctrl-btn" data-fl-next title="Bước tiếp" aria-label="Bước tiếp">→</button>
            </div>
          </div>

          ${scenarioTabs}

          <div class="fl-stage">
            <svg viewBox="0 0 900 230" width="900" height="230" style="width:100%;height:auto;" role="img" aria-label="${config.title}">
              <defs>
                <filter id="flGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${stepPalette.dot}" flood-opacity="0.55" />
                </filter>
                <marker id="flArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="${stepPalette.dot}" />
                </marker>
              </defs>
              <rect x="1" y="1" width="898" height="228" rx="10" fill="#070b12" stroke="#1e293b" stroke-width="1.5" />
              ${bgEdges.join('')}
              <path d="${pathD}" fill="none" stroke="${stepPalette.dot}" stroke-width="3" stroke-dasharray="8,6" marker-end="url(#flArr)" class="fl-active-path" />
              ${nodesSvg}
              <g>
                <rect x="${Math.max(12, Math.min(750, labelX - 70))}" y="${Math.max(8, labelY - 12)}" width="140" height="24" rx="12" fill="${stepPalette.fill}" stroke="${stepPalette.dot}" stroke-width="1.4" />
                <text x="${Math.max(82, Math.min(820, labelX))}" y="${Math.max(24, labelY + 4)}" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800" font-family="Plus Jakarta Sans, Segoe UI, sans-serif">${st.label}</text>
              </g>
              ${packetAnim}
            </svg>
          </div>
          <div class="fl-swipe-hint">Tự cuộn theo bước · Vuốt ngang hoặc bấm Toàn cảnh</div>

          <div class="fl-footer">
            <div class="fl-step-info">
              <div class="fl-step-meta">
                <span class="fl-step-label" style="color:${stepPalette.text};">Bước ${stepIdx + 1}/${sc.steps.length}</span>
                <div class="fl-steps-bar">${stepPills}</div>
              </div>
              <div class="fl-headline">${st.headline}</div>
              <p class="fl-detail">${st.detail}</p>
              <div class="fl-telemetry"><code>${st.telemetry}</code></div>
            </div>
          </div>
        </div>
      `;

      // Auto-pan to center active step on mobile screens (zero clipped right nodes)
      const newStage = container.querySelector('.fl-stage');
      if (newStage) {
        if (!isFit && newStage.scrollWidth > newStage.clientWidth + 12) {
          const focusCenterX = ((fromNode.x + toNode.x) / 2 / 900) * newStage.scrollWidth;
          const maxScroll = newStage.scrollWidth - newStage.clientWidth;
          const targetLeft = Math.max(0, Math.min(maxScroll, Math.round(focusCenterX - newStage.clientWidth / 2)));
          newStage.scrollLeft = savedScrollLeft;
          if (typeof newStage.scrollTo === 'function' && !reducedMotion) {
            requestAnimationFrame(() => newStage.scrollTo({ left: targetLeft, behavior: 'smooth' }));
          } else {
            newStage.scrollLeft = targetLeft;
          }
        } else if (savedScrollLeft > 0) {
          newStage.scrollLeft = savedScrollLeft;
        }
      }

      const fitBtn = container.querySelector('[data-fl-fit]');
      if (fitBtn) {
        fitBtn.addEventListener('click', () => {
          isFit = !isFit;
          render();
        });
      }

      container.querySelectorAll('[data-fl-scenario]').forEach((btn) => {
        btn.addEventListener('click', () => {
          scenarioIdx = Number(btn.dataset.flScenario);
          stepIdx = 0;
          render();
          resetTimer();
        });
      });
      container.querySelectorAll('[data-fl-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stepIdx = Number(btn.dataset.flStep);
          render();
          resetTimer();
        });
      });
      const prevBtn = container.querySelector('[data-fl-prev]');
      const nextBtn = container.querySelector('[data-fl-next]');
      const playBtn = container.querySelector('[data-fl-play]');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          const total = config.scenarios[scenarioIdx].steps.length;
          stepIdx = (stepIdx - 1 + total) % total;
          render();
          resetTimer();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          const total = config.scenarios[scenarioIdx].steps.length;
          stepIdx = (stepIdx + 1) % total;
          render();
          resetTimer();
        });
      }
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          isPlaying = !isPlaying;
          render();
          resetTimer();
        });
      }
    }

    function resetTimer() {
      clearInterval(timer);
      if (isPlaying) {
        timer = setInterval(() => {
          const total = config.scenarios[scenarioIdx].steps.length;
          stepIdx = (stepIdx + 1) % total;
          render();
        }, 3600);
      }
    }

    render();
    resetTimer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountFlowLab);
  } else {
    mountFlowLab();
  }
})();
