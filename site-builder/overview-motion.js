/**
 * Laravel N-Layer & Request Flow — Animated Motion Explainer ("Video / GIF" Vector Player)
 * Renders an auto-looping, 4-act choreographed visual animation where Service Provider
 * supplies dependencies into the Service Container, Client fires a Request through
 * Route/Middleware/FormRequest, Container flies & docks modules into Thin Controller,
 * Business/Data execute, and API Resource returns JSON while Async Queue splits off.
 *
 * Zero external dependencies · Hard-locked height (Zero-CLS) · 100% Offline PWA ready.
 */
(function () {
  const SCENES = [
    {
      id: 0,
      label: '1. Đăng ký lúc start',
      step: 'Bước 1/4',
      headline: 'Bạn code bind() vào AppServiceProvider: App vừa start là tự nạp vào Container',
      caption: 'Bạn viết sẵn luật ghép $this->app->bind(...) trong hàm register() của AppServiceProvider.php (ví dụ: ai xin cổng thanh toán thì cấp máy VNPay). Mỗi lần Laravel khởi động trước khi nhận request, framework tự chạy register() để nạp bản đồ đồ nghề này vào kho Service Container.',
      where: 'Bạn code tại: app/Providers/AppServiceProvider.php → register() { $this->app->bind(PaymentInterface::class, VnPayGateway::class); }',
      accent: '#c4b5fd',
    },
    {
      id: 1,
      label: '2. Khách bấm mua',
      step: 'Bước 2/4',
      headline: 'Anh Minh bấm "Mua bàn phím 890k", request đi qua 3 lớp gác cổng trước Controller',
      caption: 'Khi request POST /api/v1/orders bay tới, Laravel dò bản đồ URL bạn khai báo trong routes/api.php, chạy qua chốt đăng nhập & chống spam bạn cấu hình ở bootstrap/app.php, rồi chạy StoreOrderRequest để lọc sạch mọi trường rác trước khi cho vào Controller.',
      where: 'Bạn code tại: routes/api.php + bootstrap/app.php (withMiddleware) + app/Http/Requests/StoreOrderRequest.php',
      accent: '#7dd3fc',
    },
    {
      id: 2,
      label: '3. Tự ghép DI & chốt đơn',
      step: 'Bước 3/4',
      headline: 'Container lấy đồ đã đăng ký lúc start thả thẳng vào OrderController để chốt đơn',
      caption: 'Bạn chỉ cần khai báo tham số trong __construct() của OrderController, Service Container tự lấy đúng đối tượng đã bind() từ Bước 1 thả vào (không tự gõ new). Controller gọi OrderPolicy kiểm đúng chủ, rồi giao CreateOrderAction bọc DB::transaction trừ 1 bàn phím qua Order Model.',
      where: 'Bạn code tại: app/Http/Controllers/OrderController.php → app/Policies/OrderPolicy.php → app/Actions/CreateOrderAction.php',
      accent: '#fda4af',
    },
    {
      id: 3,
      label: '4. Trả biên lai & tách Queue',
      step: 'Bước 4/4',
      headline: 'Trả biên lai JSON sau 38ms, còn gửi mail và báo kho đẩy sang Queue Worker',
      caption: 'Controller bọc đơn hàng vào OrderResource để che cột nội bộ rồi trả ngay HTTP 201 về máy anh Minh. Đồng thời sự kiện OrderCreated kèm afterCommit() đẩy Job gửi mail (ShouldQueue) sang Redis Worker chạy ngầm để khách không phải chờ 5 giây.',
      where: 'Bạn code tại: app/Http/Resources/OrderResource.php + app/Events/OrderCreated.php + app/Jobs/SendOrderEmailJob.php',
      accent: '#6ee7b7',
    },
  ];

  const SCENE_MS = 6800;
  const TOTAL_MS = SCENE_MS * SCENES.length;

  function mountMotionPlayer() {
    const host = document.getElementById('overviewMotionPlayer');
    if (!host) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isPlaying = !reducedMotion;
    let isFit = false;
    let elapsed = 0;
    let lastTs = null;
    let rafId = null;
    let currentScene = -1;

    host.innerHTML = `
      <div class="mc-card" data-scene="0">
        <div class="mc-top">
          <span class="mc-title-text">Toàn cảnh luồng Laravel N-Layer: Provider nạp đồ, Client gửi Request, Container ghép DI</span>
          <div class="mc-top-actions">
            <button type="button" class="mc-btn mc-fit-btn" id="mcFitBtn" aria-pressed="false">Toàn cảnh</button>
            <button type="button" class="mc-btn" id="mcReplayBtn" title="Phát lại từ đầu" aria-label="Phát lại từ đầu">Phát lại</button>
            <button type="button" class="mc-btn mc-btn-primary" id="mcPlayBtn">${isPlaying ? 'Tạm dừng' : 'Phát'}</button>
          </div>
        </div>

        <div class="mc-stage-wrap">
          <svg class="mc-svg" viewBox="0 0 1000 390" width="1000" height="390" role="img" aria-label="Hoạt ảnh mô tả luồng Provider, Service Container, Client Request, Thin Controller và N-Layer trong Laravel">
            <defs>
              <pattern id="mcGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(148,163,184,0.06)" stroke-width="1"/>
              </pattern>
              <filter id="mcGlowCyan" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#38bdf8" flood-opacity="0.65"/>
              </filter>
              <filter id="mcGlowRose" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#fb7185" flood-opacity="0.65"/>
              </filter>
              <filter id="mcGlowViolet" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#a78bfa" flood-opacity="0.65"/>
              </filter>
              <filter id="mcGlowEmerald" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#34d399" flood-opacity="0.65"/>
              </filter>
              <marker id="mcArrMuted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
              </marker>
              <marker id="mcArrCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
              </marker>
              <marker id="mcArrRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185"/>
              </marker>
              <marker id="mcArrEmerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/>
              </marker>
              <marker id="mcArrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24"/>
              </marker>
            </defs>

            <!-- Canvas & subtle architectural grid -->
            <rect width="1000" height="390" fill="#070b12"/>
            <rect width="1000" height="390" fill="url(#mcGrid)"/>

            <!-- Zone Backplates -->
            <rect x="22" y="16" width="956" height="84" rx="12" fill="rgba(167,139,250,0.04)" stroke="rgba(167,139,250,0.16)" stroke-dasharray="5,5"/>
            <text x="36" y="34" fill="#a78bfa" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace" letter-spacing="0.08em">BOOT &amp; DEPENDENCY INJECTION (CUNG CẤP &amp; GHÉP THÀNH PHẦN)</text>

            <rect x="22" y="114" width="956" height="162" rx="12" fill="rgba(56,189,248,0.03)" stroke="rgba(148,163,184,0.12)"/>
            <text x="36" y="132" fill="#64748b" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace" letter-spacing="0.08em">LUỒNG REQUEST CHÍNH XUYÊN 4 TẦNG N-LAYER</text>

            <!-- Passive Connector Tracks -->
            <!-- Provider -> Container -->
            <path d="M 272 64 L 408 64" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#mcArrMuted)"/>
            <!-- Container -> Controller DI Drop Track -->
            <path d="M 596 92 C 596 128, 608 128, 608 152" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#mcArrMuted)"/>
            <!-- Client -> Guard -> Controller -> Business -> Data -->
            <line x1="166" y1="202" x2="220" y2="202" stroke="#334155" stroke-width="2" marker-end="url(#mcArrMuted)"/>
            <line x1="464" y1="202" x2="516" y2="202" stroke="#334155" stroke-width="2" marker-end="url(#mcArrMuted)"/>
            <line x1="696" y1="202" x2="736" y2="202" stroke="#334155" stroke-width="2" marker-end="url(#mcArrMuted)"/>
            <line x1="872" y1="202" x2="872" y2="288" stroke="#334155" stroke-width="2" marker-end="url(#mcArrMuted)"/>
            <!-- Return Response Track (Controller -> Resource -> Client) -->
            <path d="M 608 254 L 608 334 L 100 334 L 100 256" fill="none" stroke="#1e293b" stroke-width="2" stroke-dasharray="6,5" marker-end="url(#mcArrMuted)"/>
            <!-- Async Queue Split Track -->
            <path d="M 804 254 L 804 288" fill="none" stroke="#1e293b" stroke-width="2" stroke-dasharray="5,4"/>

            <!-- ==================== TOP ROW: PROVIDER + CONTAINER ==================== -->
            <!-- AppServiceProvider -->
            <g class="mc-node mc-node-provider">
              <rect x="44" y="42" width="228" height="46" rx="10" fill="#1b1636" stroke="#a78bfa" stroke-width="1.6"/>
              <text x="158" y="61" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Inter, sans-serif">AppServiceProvider</text>
              <text x="158" y="77" text-anchor="middle" fill="#c4b5fd" font-size="10.5" font-family="JetBrains Mono, monospace">register() · bind()</text>
            </g>

            <!-- Service Container (Docking Hub — clean spacing, zero overlap with DI pieces) -->
            <g class="mc-node mc-node-container">
              <rect x="404" y="40" width="328" height="50" rx="10" fill="#17112b" stroke="#a78bfa" stroke-width="1.8"/>
              <text x="420" y="60" fill="#ddd6fe" font-size="11.5" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">Service Container</text>
              <text x="420" y="77" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, monospace">Kho tự lắp ghép DI</text>
              <!-- Empty dashed dock slots inside container -->
              <rect x="572" y="47" width="70" height="36" rx="7" fill="rgba(15,23,42,0.75)" stroke="rgba(167,139,250,0.35)" stroke-dasharray="3,3"/>
              <rect x="650" y="47" width="70" height="36" rx="7" fill="rgba(15,23,42,0.75)" stroke="rgba(251,113,133,0.35)" stroke-dasharray="3,3"/>
            </g>

            <!-- ==================== MAIN ROW: CLIENT -> GUARD -> CONTROLLER -> BUSINESS ==================== -->
            <!-- 1. Client -->
            <g class="mc-node mc-node-client">
              <rect x="42" y="152" width="124" height="100" rx="12" fill="#0f1d38" stroke="#38bdf8" stroke-width="1.8"/>
              <text x="104" y="176" text-anchor="middle" fill="#7dd3fc" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace">CLIENT</text>
              <text x="104" y="198" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="800" font-family="Inter, sans-serif">Web / Mobile</text>
              <rect x="54" y="212" width="100" height="24" rx="6" fill="#070d19" stroke="#1e3a5f"/>
              <text x="104" y="228" text-anchor="middle" fill="#38bdf8" font-size="9.5" font-weight="700" font-family="JetBrains Mono, monospace" class="mc-client-cmd">POST /orders</text>
            </g>

            <!-- 2. Entry & Guard Stack (Route -> Middleware -> FormRequest) -->
            <g class="mc-node mc-node-guard">
              <rect x="224" y="148" width="240" height="108" rx="12" fill="#0e172a" stroke="#38bdf8" stroke-width="1.6"/>
              <text x="238" y="166" fill="#7dd3fc" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace">01 · ENTRY &amp; GUARD</text>

              <g class="mc-gate mc-gate-1">
                <rect x="236" y="176" width="68" height="66" rx="8" fill="#13223d" stroke="#38bdf8" stroke-width="1.2"/>
                <text x="270" y="200" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700" font-family="Inter, sans-serif">Route</text>
                <text x="270" y="216" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="JetBrains Mono, monospace">api.php</text>
                <text x="270" y="233" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800" class="mc-check">✓</text>
              </g>
              <g class="mc-gate mc-gate-2">
                <rect x="310" y="176" width="68" height="66" rx="8" fill="#13223d" stroke="#fbbf24" stroke-width="1.2"/>
                <text x="344" y="200" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700" font-family="Inter, sans-serif">Middlew.</text>
                <text x="344" y="216" text-anchor="middle" fill="#fde68a" font-size="9.5" font-family="JetBrains Mono, monospace">Auth</text>
                <text x="344" y="233" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800" class="mc-check">✓</text>
              </g>
              <g class="mc-gate mc-gate-3">
                <rect x="384" y="176" width="68" height="66" rx="8" fill="#13223d" stroke="#fb7185" stroke-width="1.2"/>
                <text x="418" y="200" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700" font-family="Inter, sans-serif">FormReq</text>
                <text x="418" y="216" text-anchor="middle" fill="#fda4af" font-size="9.5" font-family="JetBrains Mono, monospace">Validate</text>
                <text x="418" y="233" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800" class="mc-check">✓</text>
              </g>
            </g>

            <!-- 3. Thin Controller (Presentation + Docking Target for DI!) -->
            <g class="mc-node mc-node-controller">
              <rect x="520" y="148" width="176" height="108" rx="12" fill="#1f1122" stroke="#fb7185" stroke-width="1.8"/>
              <text x="534" y="166" fill="#fda4af" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace">02 · THIN CONTROLLER</text>
              <text x="534" y="186" fill="#f8fafc" font-size="13" font-weight="800" font-family="Inter, sans-serif">OrderController</text>
              <text x="534" y="201" fill="#94a3b8" font-size="9.5" font-family="JetBrains Mono, monospace">__construct(DI ghép vào)</text>
              <!-- Docking slots inside Controller -->
              <rect x="534" y="211" width="70" height="34" rx="7" fill="rgba(7,11,18,0.8)" stroke="rgba(167,139,250,0.4)" stroke-dasharray="3,3"/>
              <rect x="612" y="211" width="70" height="34" rx="7" fill="rgba(7,11,18,0.8)" stroke="rgba(251,113,133,0.4)" stroke-dasharray="3,3"/>
            </g>

            <!-- 4. Business Logic (Policy + Action/Service) -->
            <g class="mc-node mc-node-business">
              <rect x="740" y="148" width="218" height="108" rx="12" fill="#290c18" stroke="#fb7185" stroke-width="1.8"/>
              <text x="754" y="166" fill="#fda4af" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace">03 · BUSINESS LOGIC</text>
              <text x="754" y="188" fill="#f8fafc" font-size="13" font-weight="800" font-family="Inter, sans-serif">Action / Service + Policy</text>
              <text x="754" y="207" fill="#cbd5e1" font-size="10.5" font-family="JetBrains Mono, monospace">Gate::authorize('create')</text>
              <text x="754" y="224" fill="#cbd5e1" font-size="10.5" font-family="JetBrains Mono, monospace">DB::transaction() + Lock</text>
              <text x="754" y="241" fill="#fbbf24" font-size="10.5" font-family="JetBrains Mono, monospace">OrderCreated::dispatch()</text>
            </g>

            <!-- ==================== BOTTOM ROW: RESPONSE, QUEUE, DATA ==================== -->
            <!-- API Resource Return Pill -->
            <g class="mc-node mc-node-resource">
              <rect x="275" y="308" width="240" height="52" rx="10" fill="#082420" stroke="#34d399" stroke-width="1.8"/>
              <text x="395" y="330" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="800" font-family="Inter, sans-serif">API Resource (JSON Sạch)</text>
              <text x="395" y="347" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-family="JetBrains Mono, monospace">HTTP 201 Created · ~38ms</text>
            </g>

            <!-- Async Redis Queue Worker -->
            <g class="mc-node mc-node-queue">
              <rect x="652" y="294" width="160" height="68" rx="10" fill="#2c1605" stroke="#fbbf24" stroke-width="1.6"/>
              <text x="732" y="315" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace">ASYNC QUEUE</text>
              <text x="732" y="334" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700" font-family="Inter, sans-serif">Redis Worker</text>
              <text x="732" y="350" text-anchor="middle" fill="#fbbf24" font-size="10" font-family="JetBrains Mono, monospace">Mail · ERP Webhook</text>
            </g>

            <!-- Data Layer (Eloquent + DB) -->
            <g class="mc-node mc-node-data">
              <rect x="826" y="294" width="132" height="68" rx="10" fill="#07281e" stroke="#34d399" stroke-width="1.8"/>
              <text x="892" y="315" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="800" font-family="JetBrains Mono, monospace">04 · DATA</text>
              <text x="892" y="334" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700" font-family="Inter, sans-serif">Eloquent DB</text>
              <text x="892" y="350" text-anchor="middle" fill="#34d399" font-size="10" font-family="JetBrains Mono, monospace">COMMIT ✓</text>
            </g>

            <!-- ==================== ACTIVE ANIMATED FLOW BEAMS & ORBS ==================== -->
            <!-- Scene 2: Request Orb (Client -> Route -> Middleware -> FormRequest -> Controller) -->
            <g class="mc-beam mc-beam-req">
              <path d="M 166 202 L 520 202" fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-dasharray="8,6" marker-end="url(#mcArrCyan)" class="mc-dash"/>
              <circle r="8" fill="#38bdf8" opacity="0.32"><animateMotion dur="2.2s" repeatCount="indefinite" path="M 166 202 L 520 202"/></circle>
              <circle r="4.5" fill="#ffffff" stroke="#38bdf8" stroke-width="2"><animateMotion dur="2.2s" repeatCount="indefinite" path="M 166 202 L 520 202"/></circle>
            </g>

            <!-- Scene 3: Execution Beam (Controller -> Business -> Data) -->
            <g class="mc-beam mc-beam-exec">
              <path d="M 696 202 L 872 202 L 872 292" fill="none" stroke="#fb7185" stroke-width="3.2" stroke-dasharray="8,6" marker-end="url(#mcArrRose)" class="mc-dash"/>
              <circle r="8" fill="#fb7185" opacity="0.35"><animateMotion dur="2.0s" repeatCount="indefinite" path="M 696 202 L 872 202 L 872 292"/></circle>
              <circle r="4.5" fill="#ffffff" stroke="#fb7185" stroke-width="2"><animateMotion dur="2.0s" repeatCount="indefinite" path="M 696 202 L 872 202 L 872 292"/></circle>
            </g>

            <!-- Scene 4: Response Return Beam (Controller -> API Resource -> Client) + Async Queue Split -->
            <g class="mc-beam mc-beam-res">
              <path d="M 608 256 L 608 334 L 100 334 L 100 256" fill="none" stroke="#34d399" stroke-width="3.2" stroke-dasharray="8,6" marker-end="url(#mcArrEmerald)" class="mc-dash"/>
              <circle r="8" fill="#34d399" opacity="0.35"><animateMotion dur="2.4s" repeatCount="indefinite" path="M 608 256 L 608 334 L 100 334 L 100 256"/></circle>
              <circle r="4.5" fill="#ffffff" stroke="#34d399" stroke-width="2"><animateMotion dur="2.4s" repeatCount="indefinite" path="M 608 256 L 608 334 L 100 334 L 100 256"/></circle>

              <path d="M 780 256 L 780 274 L 732 274 L 732 292" fill="none" stroke="#fbbf24" stroke-width="2.8" stroke-dasharray="6,5" marker-end="url(#mcArrAmber)" class="mc-dash"/>
              <circle r="6.5" fill="#fbbf24" opacity="0.38"><animateMotion dur="1.6s" repeatCount="indefinite" path="M 780 256 L 780 274 L 732 274 L 732 292"/></circle>
              <circle r="3.5" fill="#ffffff" stroke="#fbbf24" stroke-width="1.8"><animateMotion dur="1.6s" repeatCount="indefinite" path="M 780 256 L 780 274 L 732 274 L 732 292"/></circle>
            </g>

            <!-- ==================== FLYING & DOCKING MODULE PIECES ("BAY BAY GHÉP LẠI") ==================== -->
            <!-- Flying Piece A: OrderService -->
            <g class="mc-piece mc-piece-a">
              <rect x="0" y="0" width="70" height="34" rx="7" fill="#3b1d7a" stroke="#c4b5fd" stroke-width="1.6" filter="url(#mcGlowViolet)"/>
              <text x="35" y="15" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800" font-family="JetBrains Mono, monospace">Service</text>
              <text x="35" y="27" text-anchor="middle" fill="#ddd6fe" font-size="8.5" font-family="JetBrains Mono, monospace">DI #1</text>
            </g>

            <!-- Flying Piece B: PaymentContract -->
            <g class="mc-piece mc-piece-b">
              <rect x="0" y="0" width="70" height="34" rx="7" fill="#7c1030" stroke="#fda4af" stroke-width="1.6" filter="url(#mcGlowRose)"/>
              <text x="35" y="15" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800" font-family="JetBrains Mono, monospace">Payment</text>
              <text x="35" y="27" text-anchor="middle" fill="#fecdd3" font-size="8.5" font-family="JetBrains Mono, monospace">DI #2</text>
            </g>
          </svg>
        </div>

        <div class="mc-swipe-hint">Tự cuộn theo cảnh · Vuốt ngang hoặc bấm Toàn cảnh</div>

        <div class="mc-bottom">
          <div class="mc-chapters" role="tablist" aria-label="Các cảnh mô phỏng">
            ${SCENES.map(
              (s, idx) => `
                <button type="button" class="mc-chapter" data-mc-scene="${idx}" role="tab" aria-selected="${idx === 0}">
                  <span class="mc-chapter-label">${s.label}</span>
                  <span class="mc-chapter-bar"><span class="mc-chapter-fill" data-mc-fill="${idx}"></span></span>
                </button>`
            ).join('')}
          </div>
          <div class="mc-caption-row">
            <div class="mc-caption-head">
              <span class="mc-scene-step" id="mcSceneBadge"></span>
              <strong class="mc-caption-headline" id="mcCaptionHeadline"></strong>
            </div>
            <p class="mc-caption-text" id="mcCaptionText"></p>
            <div class="mc-caption-where"><code id="mcCaptionWhere"></code></div>
          </div>
        </div>
      </div>
    `;

    const card = host.querySelector('.mc-card');
    const stageWrap = host.querySelector('.mc-stage-wrap');
    const fitBtn = host.querySelector('#mcFitBtn');
    const playBtn = host.querySelector('#mcPlayBtn');
    const replayBtn = host.querySelector('#mcReplayBtn');
    const badgeEl = host.querySelector('#mcSceneBadge');
    const headlineEl = host.querySelector('#mcCaptionHeadline');
    const captionEl = host.querySelector('#mcCaptionText');
    const whereEl = host.querySelector('#mcCaptionWhere');
    const chapterBtns = Array.from(host.querySelectorAll('[data-mc-scene]'));
    const chapterFills = Array.from(host.querySelectorAll('[data-mc-fill]'));

    const SCENE_PAN_RATIOS = [0.35, 0.04, 0.94, 0.44];

    function panStageForScene(idx, instant) {
      if (!stageWrap || isFit) return;
      const maxScroll = stageWrap.scrollWidth - stageWrap.clientWidth;
      if (maxScroll <= 12) return;
      const ratio = SCENE_PAN_RATIOS[idx] ?? 0;
      const target = Math.round(maxScroll * ratio);
      if (typeof stageWrap.scrollTo === 'function') {
        stageWrap.scrollTo({ left: target, behavior: instant || reducedMotion ? 'auto' : 'smooth' });
      } else {
        stageWrap.scrollLeft = target;
      }
    }

    if (fitBtn) {
      fitBtn.addEventListener('click', () => {
        isFit = !isFit;
        card.classList.toggle('is-fit', isFit);
        fitBtn.setAttribute('aria-pressed', String(isFit));
        fitBtn.textContent = isFit ? 'Phóng to' : 'Toàn cảnh';
        if (!isFit) {
          requestAnimationFrame(() => panStageForScene(Math.max(0, currentScene), true));
        }
      });
    }

    function applyVisualState(ms) {
      const clamped = ((ms % TOTAL_MS) + TOTAL_MS) % TOTAL_MS;
      const idx = Math.min(SCENES.length - 1, Math.floor(clamped / SCENE_MS));
      const sceneProgress = (clamped - idx * SCENE_MS) / SCENE_MS;

      if (idx !== currentScene) {
        const isFirst = currentScene === -1;
        currentScene = idx;
        const sc = SCENES[idx];
        card.setAttribute('data-scene', String(idx));
        badgeEl.textContent = sc.step;
        badgeEl.style.color = sc.accent;
        headlineEl.textContent = sc.headline;
        captionEl.textContent = sc.caption;
        whereEl.textContent = sc.where;
        chapterBtns.forEach((b, i) => {
          b.classList.toggle('active', i === idx);
          b.setAttribute('aria-selected', String(i === idx));
        });
        panStageForScene(idx, isFirst);
      }

      chapterFills.forEach((fill, i) => {
        if (i < idx) fill.style.width = '100%';
        else if (i > idx) fill.style.width = '0%';
        else fill.style.width = (sceneProgress * 100).toFixed(1) + '%';
      });
    }

    function tick(ts) {
      if (!isPlaying) return;
      if (lastTs !== null) {
        const dt = Math.min(100, ts - lastTs);
        elapsed = (elapsed + dt) % TOTAL_MS;
      }
      lastTs = ts;
      applyVisualState(elapsed);
      rafId = requestAnimationFrame(tick);
    }

    function syncPlayState() {
      playBtn.textContent = isPlaying ? 'Tạm dừng' : 'Phát';
      card.classList.toggle('is-paused', !isPlaying);
      if (isPlaying) {
        lastTs = null;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    }

    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      syncPlayState();
    });

    replayBtn.addEventListener('click', () => {
      elapsed = 0;
      lastTs = null;
      applyVisualState(0);
      if (!isPlaying) {
        isPlaying = true;
        syncPlayState();
      }
    });

    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetIdx = Number(btn.dataset.mcScene);
        elapsed = targetIdx * SCENE_MS + 60;
        lastTs = null;
        applyVisualState(elapsed);
      });
    });

    applyVisualState(0);
    if (isPlaying) {
      rafId = requestAnimationFrame(tick);
    } else {
      card.classList.add('is-paused');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMotionPlayer);
  } else {
    mountMotionPlayer();
  }
})();
