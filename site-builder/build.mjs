import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { generateAppIconPng } from './png-icon.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LESSONS_DIR = path.join(ROOT_DIR, 'lessons');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const ASSETS_SRC = path.join(LESSONS_DIR, 'assets');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const PARTS = [
  {
    id: 'phase-1',
    tag: 'Chặng 1: Cơ chế lõi',
    title: 'Trước khi viết code: Request đi qua đâu và các class tự nối với nhau thế nào?',
    desc: 'Giải đáp hai câu hỏi khiến người mới bối rối nhất khi mở một dự án Laravel do AI sinh ra.',
    lessons: [1, 2],
  },
  {
    id: 'phase-2',
    tag: 'Chặng 2: 4 tầng N-Layer',
    title: 'Xây luồng nghiệp vụ thật: Chia tầng thế nào để tránh Fat Controller?',
    desc: 'Đi theo đúng thứ tự một đơn hàng chảy từ ngoài vào trong DB, mỗi bài giải quyết một điểm nghẽn và sinh ra đúng một tầng N-Layer.',
    lessons: [3, 4, 5],
  },
  {
    id: 'phase-3',
    tag: 'Chặng 3: Chịu tải và bảo mật',
    title: 'Khi đưa lên Production: Giữ API nhanh, ổn định và an toàn',
    desc: 'Tách việc nặng ra chạy nền, tăng tốc đọc bằng Cache và bịt các lỗ hổng AI hay vô tình tạo ra.',
    lessons: [6, 7],
  },
  {
    id: 'phase-4',
    tag: 'Chặng 4: Kiểm soát AI',
    title: 'Khi Vibe-Code dài hạn: Thêm tính năng mới không làm gãy tính năng cũ',
    desc: 'Khóa chất lượng bằng Artisan CLI, Feature Tests tự động và file luật kiến trúc AGENTS.md.',
    lessons: [8],
  },
];

const LESSON_META = [
  {
    num: 1,
    id: 'bai-01',
    file: 'bai-01-ban-do-thu-muc-va-request-lifecycle.md',
    shortTitle: 'Bản đồ thư mục và Request Lifecycle',
    docsUrl: 'https://laravel.com/docs/lifecycle',
    docsLabel: 'Docs: Request Lifecycle',
    story: 'Ngày 2 làm MiniShop: Frontend gọi POST /api/orders lúc thì nhận 401, lúc thì 422, lúc thì 500. Bạn mở repo thấy hàng chục thư mục không biết request đi qua đâu trước, còn AI vừa tạo file app/Http/Kernel.php nhưng chạy mãi không ăn.',
    question: 'Một request từ lúc bấm nút thực sự chảy qua những chốt nào trong Laravel 11/12+, và vì sao Kernel.php lại vô tác dụng?',
    solution: 'Laravel gom toàn bộ luồng khởi động về một trục thẳng qua public/index.php và bootstrap/app.php. Khi nắm 6 chặng của Request Lifecycle, chỉ cần nhìn mã lỗi HTTP là bạn chỉ tay trúng ngay file đang chặn request trong 10 giây.',
    artifacts: ['public/index.php', 'bootstrap/app.php', 'Request Lifecycle'],
    badDesign: 'Nhét code khởi tạo, đọc header hay chặn lỗi rải rác trong Controller hoặc file tự chế; khi gặp lỗi 401/419/422/500 phải mò mò sửa đại cả chục file, hoặc dùng nhầm cấu trúc cũ app/Http/Kernel.php khiến cấu hình không chạy.',
    goodDesign: 'Mọi request đi qua đúng 1 trục 6 chặng cố định từ public/index.php và bootstrap/app.php. Nhìn mã lỗi HTTP là định vị đúng file trong 10 giây, dễ nâng cấp và bất kỳ dev hay AI nào mở repo cũng đọc ra ngay.',
    summary: 'Cấu trúc tinh gọn Laravel 11/12+ và 6 chặng đường đi của HTTP Request.',
  },
  {
    num: 2,
    id: 'bai-02',
    file: 'bai-02-service-container-di-providers-facades.md',
    shortTitle: 'Service Container (DI), Providers và Facades',
    docsUrl: 'https://laravel.com/docs/container',
    docsLabel: 'Docs: Service Container',
    story: 'MiniShop ban đầu thanh toán qua VNPay, tuần sau sếp bảo đổi sang Stripe và phải viết test không trừ tiền thật. Nhưng AI đã viết new VnPayGateway() rải khắp 6 file, còn chỗ khác lại thấy Cache::remember() gọi như hàm static mà vẫn test được.',
    question: 'Vì sao code chuẩn gần như không gõ new Service(), và làm sao đổi cả cổng thanh toán mà chỉ sửa đúng 1 dòng?',
    solution: 'Laravel tạo ra nhà kho trung tâm Service Container kết hợp AppServiceProvider: bạn chỉ khai báo thứ mình cần trong __construct, framework tự khởi tạo và lắp ghép sẵn (Auto-wiring DI). Đổi VNPay sang Stripe hay đổi sang bản giả lập khi test chỉ sửa đúng 1 dòng bind().',
    artifacts: ['Service Container', 'AppServiceProvider', 'Facades'],
    badDesign: 'Gọi trực tiếp new VnPayGateway(env("KEY")) cứng trong từng Controller/Action. Mỗi lần đổi nhà cung cấp, thêm tham số constructor hay viết Unit Test là phải đi sửa hàng chục file và không thể giả lập (mock) cổng thanh toán.',
    goodDesign: 'Chỉ phụ thuộc vào Interface và đăng ký 1 chỗ duy nhất trong AppServiceProvider::register(). Khi đổi VNPay sang Stripe hoặc đổi sang bản giả lập trong test, chỉ sửa đúng 1 dòng bind() mà không chạm vào bất kỳ Controller nào.',
    summary: 'Cơ chế tự lắp ghép phụ thuộc (DI), Interface Binding và Facades.',
  },
  {
    num: 3,
    id: 'bai-03',
    file: 'bai-03-entry-layer-routing-middleware-form-request.md',
    shortTitle: 'Tầng 1 (Entry): Routing, Middleware và FormRequest',
    docsUrl: 'https://laravel.com/docs/routing',
    docsLabel: 'Docs: Routing & Validation',
    story: 'MiniShop mở test công khai được 1 tiếng thì dính liền 2 cú sốc: bot spam gọi API tạo 2.000 đơn rác, và một người dùng mở F12 nhét thêm "status": "paid", "total_amount": 0 vào JSON gửi lên. Controller của AI dùng $request->all() nên duyệt luôn đơn 0 đồng!',
    question: 'Chẳng lẽ Controller nào cũng phải tự viết 40 dòng if/else kiểm tra token, đếm lượt spam và lọc tay từng trường dữ liệu?',
    solution: 'Laravel dựng sẵn cổng an ninh ngay tầng ngoài trước cửa Controller: Middleware chặn người lạ và giới hạn tần suất (auth:sanctum, throttle), Route Model Binding tự tìm bản ghi theo UUID, và FormRequest chỉ cho lọt đúng trường hợp lệ qua $request->validated().',
    artifacts: ['Routes', 'Middleware', 'FormRequest', 'validated()'],
    badDesign: 'Viết hàm closure 80 dòng ngay trong routes/api.php, tự viết if (!$request->user()) lặp lại khắp nơi và lưu thẳng Order::create($request->all()) không kiểm tra đầu vào, mở toang lỗ hổng sửa giá 0 đồng và spam sập server.',
    goodDesign: 'Tách sạch 3 chốt gác trước cửa Controller: Route chỉ định tuyến, Middleware khóa đăng nhập và rate-limit dùng chung toàn cục, FormRequest tự động trả 422 khi sai dữ liệu và chỉ cấp $request->validated() sạch tuyệt đối.',
    summary: 'Chặn cửa, xác thực, rate-limit và lọc sạch dữ liệu đầu vào trước khi vào Controller.',
  },
  {
    num: 4,
    id: 'bai-04',
    file: 'bai-04-presentation-controller-api-resource-n-layer.md',
    shortTitle: 'Tầng 2 và 3: Thin Controller, Action/Service và Policy',
    docsUrl: 'https://laravel.com/docs/controllers',
    docsLabel: 'Docs: Controllers & Policies',
    story: 'Sau 1 tuần vibe code, hàm OrderController::store() phình lên 220 dòng. Khi cần tái sử dụng logic tạo đơn cho tác vụ import Excel ban đêm, bạn bó tay vì code bị dính cứng vào HTTP $request. Tệ hơn, API trả thẳng Model ra JSON làm lộ cột nội bộ và khách A đổi ID trên URL xem trộm được đơn của khách B.',
    question: 'Làm sao tách tầng để Controller luôn mỏng, nghiệp vụ dùng lại được mọi nơi, chặn xem trộm dữ liệu và không bao giờ lộ cột DB nhạy cảm?',
    solution: 'Áp chuẩn N-Layer vào Laravel: tách quyền theo bản ghi ra Policy, đẩy toàn bộ luật nghiệp vụ sạch (không dính HTTP) vào Action/Service, giữ Thin Controller dưới 20 dòng chỉ làm nhạc trưởng, và khóa cứng dữ liệu trả ra qua API Resource.',
    artifacts: ['Thin Controller', 'Policy', 'Action / Service', 'API Resource'],
    badDesign: 'Nhồi 200 dòng validate, phân quyền, tính tiền, trừ kho, gửi mail vào 1 hàm Fat Controller và return response()->json($order) trực tiếp. Hậu quả: lộ cột nhạy cảm, không dùng lại được cho CLI/Queue, sửa 1 chỗ vỡ 3 chỗ và dính lỗi IDOR xem trộm đơn.',
    goodDesign: 'Mỗi file làm đúng 1 việc dưới 60 dòng: Policy khóa quyền theo chủ sở hữu, Action/Service giữ nghiệp vụ thuần không phụ thuộc HTTP nên chạy được cả API lẫn Queue/CLI, còn API Resource khóa chặt hợp đồng JSON đầu ra.',
    summary: 'Tách triệt để Fat Controller thành 4 tầng chuẩn doanh nghiệp.',
  },
  {
    num: 5,
    id: 'bai-05',
    file: 'bai-05-data-layer-eloquent-relationships-migrations.md',
    shortTitle: 'Tầng 4 (Data): Migrations, Eloquent và chống N+1',
    docsUrl: 'https://laravel.com/docs/eloquent',
    docsLabel: 'Docs: Eloquent ORM',
    story: 'Trang quản trị mới có 100 đơn hàng mà load gần 1 giây: soi log mới tá hỏa vì Laravel bắn tới 101 câu SQL! Đỉnh điểm đợt Flash Sale còn đúng 1 tai nghe, 2 khách bấm mua cùng mili-giây đều đặt thành công làm tồn kho tụt xuống -1, còn 1 đơn khác lỗi nửa chừng để lại đơn ma không có sản phẩm.',
    question: 'Vì sao Eloquent tiện vậy lại sinh ra 101 câu SQL, và làm sao bán hàng nghìn đơn cùng giây mà không bao giờ âm kho hay hỏng dữ liệu?',
    solution: 'Dùng Eager Loading (with) gom 101 câu xuống đúng 2 câu SQL, bật Model::shouldBeStrict() để bắt sống ngay trên local nếu AI quên with(), và bọc mọi thao tác ghi nhiều bảng trong DB::transaction() kèm lockForUpdate() khóa dòng dữ liệu.',
    artifacts: ['Migrations', 'Eloquent with()', 'shouldBeStrict()', 'DB::transaction'],
    badDesign: 'Sửa cột DB trực tiếp bằng phpMyAdmin khiến đồng đội lỗi đồng bộ; dùng vòng lặp foreach gọi $order->items gây 101 câu SQL (N+1); trừ tồn kho bằng $product->stock - 1 không khóa dòng và không Transaction dẫn tới âm kho và đơn ma.',
    goodDesign: 'Mọi thay đổi DB được phiên bản hóa bằng Migrations; with() gom 101 câu SQL về đúng 2 câu; shouldBeStrict() bắt lỗi N+1 ngay lúc code; DB::transaction() + lockForUpdate() bảo toàn dữ liệu 100% dù có nghìn người mua cùng giây.',
    summary: 'Quản lý schema an toàn, diệt tận gốc N+1 và bảo vệ toàn vẹn dữ liệu.',
  },
  {
    num: 6,
    id: 'bai-06',
    file: 'bai-06-async-flow-queues-jobs-events-scheduler.md',
    shortTitle: 'Luồng bất đồng bộ: Events, Queues và Scheduler',
    docsUrl: 'https://laravel.com/docs/queues',
    docsLabel: 'Docs: Queues & Events',
    story: 'Khách bấm nút Đặt hàng phải nhìn màn hình xoay vòng suốt 5 giây vì server đợi gửi xong email xác nhận, cộng điểm thành viên và bắn webhook sang kho ERP mới trả về HTTP 201. Hôm nào máy chủ mail chập chờn là cả luồng đặt hàng bị timeout theo.',
    question: 'Làm sao báo Đặt hàng thành công ngay trong 50ms nhưng email và webhook vẫn chạy bền bỉ, không bị gửi nhầm nếu DB rollback?',
    solution: 'Nghiệp vụ chính chỉ lưu DB xong rồi phát sự kiện Event với afterCommit() và trả 201 ngay lập tức. Các Listener triển khai ShouldQueue đẩy tác vụ nặng sang Redis Queue Worker xử lý ngầm kèm tự retry giãn cách; lịch hủy đơn quá hạn gom gọn vào Task Scheduler.',
    artifacts: ['Events / Listeners', 'ShouldQueue', 'afterCommit()', 'Scheduler'],
    badDesign: 'Gọi trực tiếp Mail::send() và Http::post() sang kho ERP ngay trong request đặt hàng; phát Event trước khi DB commit khiến Worker gửi mail xác nhận cả cho những đơn bị rollback; cài hàng chục crontab rời rạc trên server.',
    goodDesign: 'Request đặt hàng trả HTTP 201 trong ~40ms; afterCommit() đảm bảo DB lưu chắc chắn mới bắn Event; Queue Worker tự retry giãn cách khi đối tác sập và lưu vào failed_jobs để không bao giờ mất đơn hay mất email.',
    summary: 'Tách tác vụ nặng sang nền giúp API phản hồi nhanh và chịu tải tốt.',
  },
  {
    num: 7,
    id: 'bai-07',
    file: 'bai-07-caching-logging-error-handling-security.md',
    shortTitle: 'Vận hành và bảo mật: Cache, Logging và Exception',
    docsUrl: 'https://laravel.com/docs/security',
    docsLabel: 'Docs: Security & Errors',
    story: 'Ngày đưa MiniShop lên server chạy php artisan config:cache, toàn bộ chức năng thanh toán bỗng báo thiếu API Key dù ở máy local vẫn chạy ngon. Cùng lúc đó, trang danh mục bị gọi 500 lần/giây làm DB nóng ran, còn lỗi 500 trả thẳng trang HTML stack trace lộ cấu trúc code ra ngoài.',
    question: 'Tại sao env() chạy ở local mà lên server thành null, làm sao cache giảm tải DB mà không hiện dữ liệu cũ, và chuẩn hóa mọi lỗi API về 1 định dạng?',
    solution: 'Tuyệt đối chỉ gọi env() trong thư mục config/ và đọc qua config(); tăng tốc đọc bằng Cache::remember() đi kèm Cache::forget() mỗi khi Admin cập nhật; gom toàn bộ chuẩn hóa JSON lỗi về withExceptions() trong bootstrap/app.php và theo dõi qua storage/logs/laravel.log.',
    artifacts: ['Cache::remember', 'config()', 'withExceptions()', 'laravel.log'],
    badDesign: 'Gọi trực tiếp env() trong Service (lên production biến thành null); để APP_DEBUG=true làm lộ stack trace và mật khẩu DB; viết try/catch nuốt lỗi rỗng khắp nơi và để trang danh mục đánh thẳng DB hàng trăm lần mỗi giây.',
    goodDesign: 'Đọc cấu hình tập trung qua config() không bao giờ chết khi cache; Cache-Aside giảm 95% tải DB và tự xóa cache khi dữ liệu đổi; withExceptions() trả 1 khung JSON lỗi sạch duy nhất và ghi log có ngữ cảnh vào laravel.log.',
    summary: 'Tối ưu đọc với Cache-Aside, chuẩn hóa lỗi tập trung và khóa bảo mật OWASP.',
  },
  {
    num: 8,
    id: 'bai-08',
    file: 'bai-08-artisan-testing-va-bo-luat-vibe-code-ai.md',
    shortTitle: 'Kiểm soát AI: Artisan, Feature Tests và AGENTS.md',
    docsUrl: 'https://laravel.com/docs/testing',
    docsLabel: 'Docs: Testing & Artisan',
    story: 'MiniShop đã có 15 tính năng chạy ổn. Hôm nay bạn nhờ AI thêm mã giảm giá, chạy thử thấy được, nhưng hôm sau khách báo chức năng hủy đơn và tính phí ship từ tuần trước đều gãy sạch. Cứ mở phiên chat mới là AI lại quên chuẩn N-Layer và nhồi code lại vào Controller.',
    question: 'Làm sao có lưới an toàn kiểm chứng cả 15 tính năng chỉ trong 3 giây, và khóa chặt AI để phiên chat nào cũng code đúng 4 tầng?',
    solution: 'Dùng Artisan CLI (route:list, model:show) để soi X-quang dự án, ép AI luôn viết Feature Tests (RefreshDatabase) cho cả luồng đúng lẫn 401/403/422 rồi chạy php artisan test, đồng thời đặt sẵn file luật kiến trúc AGENTS.md ngay ở thư mục gốc.',
    artifacts: ['Artisan CLI', 'Feature Tests', 'Reverse Tracing', 'AGENTS.md'],
    badDesign: 'Bấm test tay trên Postman 1-2 trường hợp rồi đẩy thẳng lên production; không có file AGENTS.md nên mỗi phiên chat AI tự sáng tác 1 kiểu thư mục khác nhau, sửa tính năng mới làm gãy ngầm tính năng cũ mà không hề hay biết.',
    goodDesign: 'Một lệnh php artisan test kiểm chứng toàn bộ 15 tính năng (cả luồng đúng lẫn 401/403/422) trong 3 giây, kết hợp bộ luật AGENTS.md khóa chặt AI vào chuẩn 4 tầng N-Layer ổn định xuyên suốt vòng đời dự án.',
    summary: 'Lưới an toàn Feature Test và bộ luật điều phối AI chuẩn doanh nghiệp.',
  },
];

const DOCS_META = [
  {
    id: 'tu-dien',
    srcFile: '01-TU-DIEN-LARAVEL-VIBE-CODE.md',
    outSlug: 'tu-dien.html',
    shortTitle: 'Từ điển thuật ngữ và từ khóa prompt',
    badge: 'Tra cứu',
    isGlossary: true,
    desc: 'Tra cứu các khái niệm Laravel ánh xạ theo 4 tầng N-Layer cùng từ khóa gọi đúng tên trong prompt AI.',
  },
  {
    id: 'checklist-ai',
    srcFile: '02-CHECKLIST-SOI-CODE-AI.md',
    outSlug: 'checklist-soi-code-ai.html',
    shortTitle: 'Checklist soi code AI',
    badge: 'Code audit',
    desc: 'Sổ tay review code AI sinh ra: Fat Controller, N+1 Query, env() sai chỗ, Mass Assignment, thiếu DB::transaction và rò rỉ Model.',
  },
  {
    id: 'template-rules',
    srcFile: '03-TEMPLATE-AI-RULES-N-LAYER.md',
    outSlug: 'template-ai-rules-n-layer.html',
    shortTitle: 'Template luật kiến trúc AGENTS.md',
    badge: 'AI rules',
    desc: 'Bản mẫu file AGENTS.md / .cursorrules chuẩn doanh nghiệp, sao chép thả vào dự án để AI tuân thủ N-Layer ngay từ đầu.',
  },
];

const FILE_ROUTE_MAP = new Map([
  ['01-TU-DIEN-LARAVEL-VIBE-CODE.md', 'docs/tu-dien.html'],
  ['02-CHECKLIST-SOI-CODE-AI.md', 'docs/checklist-soi-code-ai.html'],
  ['03-TEMPLATE-AI-RULES-N-LAYER.md', 'docs/template-ai-rules-n-layer.html'],
]);

for (const l of LESSON_META) {
  const htmlSlug = l.file.replace(/\.md$/, '.html');
  FILE_ROUTE_MAP.set(l.file, `lessons/${htmlSlug}`);
  FILE_ROUTE_MAP.set(`lessons/${l.file}`, `lessons/${htmlSlug}`);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text) {
  const clean = stripTags(text)
    .replace(/`/g, '')
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  return clean || 'section';
}

function rewriteUrl(url, rootPrefix) {
  if (!url) return url;
  const trimmed = url.trim();
  if (trimmed.startsWith('#') || /^https?:\/\//i.test(trimmed) || trimmed.startsWith('mailto:')) {
    return trimmed;
  }
  const normalized = trimmed.replace(/^\.\//, '');
  const [pathPart, hashPart] = normalized.split('#');
  const hashSuffix = hashPart ? `#${hashPart}` : '';
  const decodedPath = decodeURIComponent(pathPart);
  const baseName = path.basename(decodedPath);

  if (FILE_ROUTE_MAP.has(decodedPath)) {
    return rootPrefix + FILE_ROUTE_MAP.get(decodedPath) + hashSuffix;
  }
  if (FILE_ROUTE_MAP.has(baseName)) {
    return rootPrefix + FILE_ROUTE_MAP.get(baseName) + hashSuffix;
  }
  if (/\.(svg|png|jpg|jpeg|webp)$/i.test(baseName)) {
    return rootPrefix + 'assets/' + baseName;
  }
  return trimmed;
}

function rewriteHtmlLinks(htmlBlock, rootPrefix) {
  let out = htmlBlock.replace(/\b(href|src)=["']([^"']+)["']/gi, (full, attr, val) => {
    const rewritten = rewriteUrl(val, rootPrefix);
    return `${attr}="${rewritten}"`;
  });
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const rewritten = rewriteUrl(url, rootPrefix);
    const isExt = /^https?:\/\//i.test(rewritten);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(rewritten)}"${extAttrs}>${label}</a>`;
  });
  return out;
}

function renderInlineSimple(s) {
  let out = s;
  out = out.replace(/\*\*\*([^*\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/~~([^~\n]+?)~~/g, '<del>$1</del>');
  out = out.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '<em>$1</em>');
  out = out.replace(/(?<![\w/])_([^_\n]+?)_(?![\w])/g, '<em>$1</em>');
  return out;
}

function renderInline(text, rootPrefix) {
  let s = text;
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, inner) => {
    const idx = codes.length;
    codes.push(`<code>${escapeHtml(inner)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  const imgs = [];
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const idx = imgs.length;
    const url = rewriteUrl(src, rootPrefix);
    imgs.push(`<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy" />`);
    return `\u0000IMG${idx}\u0000`;
  });

  const links = [];
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const idx = links.length;
    const rewritten = rewriteUrl(url, rootPrefix);
    const isExt = /^https?:\/\//i.test(rewritten);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    const innerLabel = renderInlineSimple(label);
    links.push(`<a href="${escapeHtml(rewritten)}"${extAttrs}>${innerLabel}</a>`);
    return `\u0000LINK${idx}\u0000`;
  });

  s = rewriteHtmlLinks(s, rootPrefix);
  s = renderInlineSimple(s);

  s = s.replace(/\u0000LINK(\d+)\u0000/g, (_, i) => links[Number(i)]);
  s = s.replace(/\u0000IMG(\d+)\u0000/g, (_, i) => imgs[Number(i)]);
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codes[Number(i)]);

  return s;
}

function parseList(lines, startIdx, rootPrefix, pageSlug, nextTaskId) {
  const firstMatch = lines[startIdx].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
  const baseIndent = firstMatch[1].length;
  const isOrdered = /^\d+\.$/.test(firstMatch[2]);
  const isTaskList = !isOrdered && /^\[[ xX]\]\s+/.test(firstMatch[3]);
  const tag = isOrdered ? 'ol' : 'ul';

  const items = [];
  let i = startIdx;

  while (i < lines.length) {
    const raw = lines[i];
    if (!raw.trim()) {
      let peek = i + 1;
      while (peek < lines.length && !lines[peek].trim()) peek++;
      if (peek < lines.length) {
        const pm = lines[peek].match(/^(\s*)([-*]|\d+\.)\s+/);
        if (pm && pm[1].length >= baseIndent) {
          i = peek;
          continue;
        }
      }
      break;
    }

    const m = raw.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (!m) {
      if (items.length > 0 && raw.match(/^\s{2,}/)) {
        items[items.length - 1].text += ' ' + raw.trim();
        i++;
        continue;
      }
      break;
    }

    const indent = m[1].length;
    const itemOrdered = /^\d+\.$/.test(m[2]);

    if (indent < baseIndent) break;

    if (indent > baseIndent) {
      const sub = parseList(lines, i, rootPrefix, pageSlug, nextTaskId);
      if (items.length > 0) {
        items[items.length - 1].subHtml += sub.html;
      }
      i = sub.nextIndex;
      continue;
    }

    if (itemOrdered !== isOrdered) break;

    items.push({ text: m[3], subHtml: '' });
    i++;
  }

  const cls = isTaskList ? ' class="task-list"' : '';
  const itemsHtml = items
    .map((it) => {
      if (isTaskList) {
        const tm = it.text.match(/^\[([ xX])\]\s+(.*)$/);
        if (tm) {
          const checked = tm[1].toLowerCase() === 'x' ? ' checked' : '';
          const cbId = `${pageSlug}-chk-${nextTaskId()}`;
          return `<li class="task-item"><input type="checkbox" id="${cbId}"${checked} /><label for="${cbId}">${renderInline(tm[2], rootPrefix)}</label>${it.subHtml}</li>`;
        }
      }
      return `<li>${renderInline(it.text, rootPrefix)}${it.subHtml}</li>`;
    })
    .join('\n');

  return { html: `<${tag}${cls}>\n${itemsHtml}\n</${tag}>`, nextIndex: i };
}

function parseMarkdown(mdText, options) {
  const { rootPrefix, pageSlug, collectToc = true } = options;
  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  const toc = [];
  const usedIds = new Map();
  let taskIdx = 0;
  let firstDetailsInserted = false;
  let imgCount = 0;

  function uniqueId(raw) {
    const base = slugifyHeading(raw);
    const n = usedIds.get(base) || 0;
    usedIds.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  }

  function parseBlockRange(lineArr) {
    const out = [];
    let i = 0;

    while (i < lineArr.length) {
      const line = lineArr[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Fenced code block
      const fenceMatch = trimmed.match(/^```(\S*)\s*$/);
      if (fenceMatch) {
        const lang = fenceMatch[1] || 'text';
        const codeLines = [];
        i++;
        while (i < lineArr.length && !lineArr[i].trim().startsWith('```')) {
          codeLines.push(lineArr[i]);
          i++;
        }
        i++;
        const codeStr = codeLines.join('\n');
        out.push(
          `<div class="code-block-wrap">` +
            `<div class="code-block-header"><span>${escapeHtml(lang)}</span><button type="button" class="copy-code-btn">Sao chép</button></div>` +
            `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(codeStr)}</code></pre>` +
          `</div>`
        );
        continue;
      }

      // <details> interactive Q&A blocks
      if (/^<details[\s>]/i.test(trimmed)) {
        if (!firstDetailsInserted) {
          firstDetailsInserted = true;
          out.push(
            `<div class="answers-toolbar">` +
              `<button type="button" class="text-action-btn" id="expandAllDetails">Mở tất cả đáp án</button>` +
              `<button type="button" class="text-action-btn" id="collapseAllDetails">Thu gọn tất cả</button>` +
            `</div>`
          );
        }
        let summaryHtml = 'Xem đáp án & phân tích';
        const innerLines = [];
        i++;
        let depth = 1;
        while (i < lineArr.length && depth > 0) {
          const cur = lineArr[i];
          const curTrim = cur.trim();
          if (/^<details[\s>]/i.test(curTrim)) depth++;
          if (/^<\/details>/i.test(curTrim)) {
            depth--;
            if (depth === 0) {
              i++;
              break;
            }
          }
          const sumMatch = curTrim.match(/^<summary>([\s\S]*?)<\/summary>$/i);
          if (sumMatch && innerLines.length === 0) {
            summaryHtml = rewriteHtmlLinks(sumMatch[1], rootPrefix);
          } else {
            innerLines.push(cur);
          }
          i++;
        }
        const bodyHtml = parseBlockRange(innerLines);
        out.push(`<details><summary>${summaryHtml}</summary><div class="details-body">${bodyHtml}</div></details>`);
        continue;
      }

      // Raw HTML <table>
      if (/^<table[\s>]/i.test(trimmed)) {
        const tblLines = [];
        let depth = 0;
        while (i < lineArr.length) {
          const cur = lineArr[i];
          depth += (cur.match(/<table[\s>]/gi) || []).length - (cur.match(/<\/table>/gi) || []).length;
          tblLines.push(cur);
          i++;
          if (depth <= 0) break;
        }
        out.push(`<div class="table-wrap">${rewriteHtmlLinks(tblLines.join('\n'), rootPrefix)}</div>`);
        continue;
      }

      // Raw HTML <div>
      if (/^<div[\s>]/i.test(trimmed)) {
        const divLines = [];
        let depth = 0;
        while (i < lineArr.length) {
          const cur = lineArr[i];
          depth += (cur.match(/<div[\s>]/gi) || []).length - (cur.match(/<\/div>/gi) || []).length;
          divLines.push(cur);
          i++;
          if (depth <= 0) break;
        }
        out.push(rewriteHtmlLinks(divLines.join('\n'), rootPrefix));
        continue;
      }

      // Horizontal Rule
      if (/^([-*_])\1{2,}\s*$/.test(trimmed)) {
        out.push('<hr />');
        i++;
        continue;
      }

      // Headings
      const headMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headMatch) {
        const level = headMatch[1].length;
        const rawTitle = headMatch[2].trim();
        const id = uniqueId(rawTitle);
        const rendered = renderInline(rawTitle, rootPrefix);
        if (collectToc && (level === 2 || level === 3)) {
          toc.push({ level, id, text: stripTags(rendered) });
        }
        out.push(`<h${level} id="${id}">${rendered}</h${level}>`);
        i++;
        continue;
      }

      // Standalone SVG / Diagram Image
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
      if (imgMatch) {
        imgCount++;
        const alt = imgMatch[1].trim() || 'Sơ đồ kiến trúc Laravel';
        const src = rewriteUrl(imgMatch[2].trim(), rootPrefix);
        const staticSrc = src.replace(/assets\/([^/]+\.svg)$/i, 'assets-static/$1');
        out.push(
          `<figure class="diagram-figure">` +
            `<div class="diagram-toolbar">` +
              `<span class="diagram-title-label">Sơ đồ kiến trúc</span>` +
              `<button type="button" class="diagram-zoom-btn">Phóng to</button>` +
            `</div>` +
            `<div class="diagram-stage"><img src="${escapeHtml(src)}" data-anim-src="${escapeHtml(src)}" data-static-src="${escapeHtml(staticSrc)}" alt="${escapeHtml(alt)}" loading="lazy" /></div>` +
            `<figcaption class="diagram-caption">${escapeHtml(alt)}</figcaption>` +
          `</figure>`
        );
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const bqLines = [];
        while (i < lineArr.length && lineArr[i].trim().startsWith('>')) {
          bqLines.push(lineArr[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        const bqHtml = bqLines
          .filter((l) => l.length > 0)
          .map((l) => `<p>${renderInline(l, rootPrefix)}</p>`)
          .join('');
        out.push(`<blockquote>${bqHtml}</blockquote>`);
        continue;
      }

      // Markdown Pipe Table
      if (
        trimmed.startsWith('|') &&
        i + 1 < lineArr.length &&
        /^\|[\s:|-]+\|$/.test(lineArr[i + 1].trim())
      ) {
        const parseRow = (rowStr) =>
          rowStr
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(lineArr[i]);
        i += 2;
        const rows = [];
        while (i < lineArr.length && lineArr[i].trim().startsWith('|')) {
          rows.push(parseRow(lineArr[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h, rootPrefix)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, rootPrefix)}</td>`).join('')}</tr>`)
          .join('')}</tbody>`;
        out.push(`<div class="table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
        continue;
      }

      // Lists
      if (/^(\s*)([-*]|\d+\.)\s+/.test(line)) {
        const listResult = parseList(lineArr, i, rootPrefix, pageSlug, () => taskIdx++);
        out.push(listResult.html);
        i = listResult.nextIndex;
        continue;
      }

      // Paragraph
      const pLines = [];
      while (i < lineArr.length) {
        const cur = lineArr[i];
        const ct = cur.trim();
        if (
          !ct ||
          /^#{1,4}\s/.test(ct) ||
          ct.startsWith('```') ||
          ct.startsWith('>') ||
          /^([-*_])\1{2,}\s*$/.test(ct) ||
          /^!\[[^\]]*\]\([^)]+\)\s*$/.test(ct) ||
          /^<(table|div|details)[\s>]/i.test(ct) ||
          /^(\s*)([-*]|\d+\.)\s+/.test(cur) ||
          (ct.startsWith('|') && i + 1 < lineArr.length && /^\|[\s:|-]+\|$/.test(lineArr[i + 1].trim()))
        ) {
          break;
        }
        pLines.push(ct);
        i++;
      }
      out.push(`<p>${renderInline(pLines.join(' '), rootPrefix)}</p>`);
    }

    return out.join('\n');
  }

  const html = parseBlockRange(lines);
  return { html, toc, imgCount };
}

function buildSidebarHtml(rootPrefix, activeId, book = 'laravel') {
  if (book === 'portal') return '';

  const partsHtml = PARTS.map((part) => {
    const items = part.lessons
      .map((num) => {
        const l = LESSON_META.find((x) => x.num === num);
        const href = `${rootPrefix}lessons/${l.file.replace(/\.md$/, '.html')}`;
        const activeCls = activeId === l.id ? ' active' : '';
        return `
          <a class="sidebar-link${activeCls}" href="${href}" data-lesson-id="${l.id}" data-lesson-num="${l.num}" title="Bài ${l.num}: ${escapeHtml(l.shortTitle)}">
            <span class="lesson-idx">${l.num}</span>
            <span>${escapeHtml(l.shortTitle)}</span>
          </a>`;
      })
      .join('');
    return `
      <div class="sidebar-group">
        <div class="sidebar-group-title">${escapeHtml(part.tag)}</div>
        ${items}
      </div>`;
  }).join('');

  const docsHtml = DOCS_META.map((d) => {
    const href = `${rootPrefix}docs/${d.outSlug}`;
    const activeCls = activeId === d.id ? ' active' : '';
    return `
      <a class="sidebar-link${activeCls}" href="${href}" title="${escapeHtml(d.shortTitle)}">
        <span>${escapeHtml(d.shortTitle)}</span>
      </a>`;
  }).join('');

  return `
    <aside class="sidebar" id="sidebar" aria-label="Điều hướng lộ trình học">
      <div class="sidebar-section">
        <div class="sidebar-progress-row">
          <span>Tiến độ Laravel</span>
          <span data-progress-text>0/8 bài (0%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" data-progress-fill></div></div>
        <button type="button" class="text-action-btn" id="resetProgressBtn">Đặt lại tiến độ</button>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-group" style="margin-bottom:10px;">
          <a class="sidebar-link${activeId === 'laravel-home' ? ' active' : ''}" href="${rootPrefix}laravel.html">
            <span>Tổng quan Laravel</span>
          </a>
        </div>
        ${partsHtml}
      </div>

      <div class="sidebar-section">
        <div class="sidebar-group-title">Tài liệu tra cứu</div>
        ${docsHtml}
        <a class="sidebar-link" href="https://laravel.com/docs" target="_blank" rel="noopener noreferrer">
          <span>Laravel Official Docs ↗</span>
        </a>
      </div>

      <div class="sidebar-section">
        <div class="sidebar-group-title">Tùy chỉnh đọc</div>
        <div class="sidebar-tools-row">
          <button type="button" class="icon-btn" id="fontDecBtn" title="Thu nhỏ cỡ chữ" aria-label="Thu nhỏ cỡ chữ">A−</button>
          <button type="button" class="icon-btn" id="fontIncBtn" title="Phóng to cỡ chữ" aria-label="Phóng to cỡ chữ">A+</button>
          <button type="button" class="icon-btn" id="flowToggleBtn" title="Bật/Tắt hiệu ứng Flow SVG" aria-label="Bật hoặc tắt hiệu ứng Flow trên sơ đồ SVG" aria-pressed="true">✨</button>
        </div>
        <div class="sidebar-links-stack">
          <button type="button" class="text-action-btn" data-pwa-install="sidebar" style="display:none;text-align:left;font-weight:600;color:var(--accent);">Cài ứng dụng Tech Dev</button>
          <a class="sidebar-link" style="padding-left:0;" href="${rootPrefix}downloads/Tech-Dev-Academy-Offline.zip" download="Tech-Dev-Academy-Offline.zip" data-offline-download>Tải bản Offline (.zip)</a>
        </div>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
  `;
}

function decorateMobileTables(html) {
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tableHtml) => {
    const theadMatch = tableHtml.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i);
    if (!theadMatch) return tableHtml;
    const headers = [];
    for (const m of theadMatch[1].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)) {
      headers.push(stripTags(m[1]).replace(/\s+/g, ' ').trim());
    }
    if (!headers.length) return tableHtml;
    return tableHtml.replace(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i, (tbodyFull, tbodyInner) => {
      const labeledInner = tbodyInner.replace(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi, (trFull, trInner) => {
        let colIdx = 0;
        const labeledCells = trInner.replace(/<td(\b[^>]*)>/gi, (tdTag, attrs) => {
          const label = headers[colIdx++] || '';
          if (!label || /data-label=/i.test(attrs)) return tdTag;
          return `<td${attrs} data-label="${escapeHtml(label)}">`;
        });
        return trFull.replace(trInner, labeledCells);
      });
      return tbodyFull.replace(tbodyInner, labeledInner);
    });
  });
}

function buildPageShell({
  title,
  description,
  rootPrefix,
  activeId,
  book = 'laravel',
  lessonId = '',
  toc = [],
  contentHtml,
  wide = false,
  studyBar = null,
}) {
  const isPortal = book === 'portal';
  const hasToc = !isPortal && toc.length > 0;
  const tocHtml = hasToc
    ? `
      <aside class="toc-aside" aria-label="Mục lục bài học">
        <div class="toc-title">Trong bài này</div>
        <ul class="toc-list">
          ${toc
            .map(
              (item) =>
                `<li class="toc-item level-${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`
            )
            .join('\n')}
        </ul>
      </aside>`
    : '';

  const mobileTocHtml = hasToc
    ? `
      <details class="mobile-toc">
        <summary><span>Mục lục bài học</span><span style="color:var(--accent);">Mở ▾</span></summary>
        <ul class="mobile-toc-list">
          ${toc
            .map(
              (item) =>
                `<li class="level-${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`
            )
            .join('\n')}
        </ul>
      </details>`
    : '';

  const studyBarHtml = studyBar
    ? `
      <nav class="mobile-study-bar" aria-label="Điều hướng nhanh bài học">
        <a class="msb-btn" href="${studyBar.prevHref}">← ${escapeHtml(studyBar.prevLabel)}</a>
        <button type="button" class="msb-btn msb-done" data-complete-toggle>Hoàn thành</button>
        <a class="msb-btn" href="${studyBar.nextHref}">${escapeHtml(studyBar.nextLabel)} →</a>
      </nav>`
    : '';

  const topbarLeftHtml = isPortal
    ? `
      <a class="brand" href="${rootPrefix}index.html">
        <span class="brand-mark">TD</span>
        <span>Tech Dev</span>
      </a>`
    : `
      <button type="button" class="icon-btn menu-btn" id="menuToggle" aria-label="Mở menu điều hướng" aria-expanded="false">☰</button>
      <a class="back-subjects-link" href="${rootPrefix}index.html" title="Quay về cổng Tech Dev">←<span class="back-label"> Tech Dev</span></a>
      <span class="topbar-sep" aria-hidden="true">/</span>
      <a class="brand" href="${rootPrefix}laravel.html">
        <span>Laravel</span>
      </a>`;

  const topbarRightProgress = isPortal ? '' : `<span class="topbar-progress" data-progress-pill>0/8 bài</span>`;
  const mainClass = isPortal ? 'main-wrap no-sidebar' : `main-wrap${hasToc ? '' : ' no-toc'}`;
  const containerClass = isPortal ? 'content-container portal-narrow' : `content-container${wide ? ' wide' : ''}`;
  const metaDesc = description || 'Tech Dev: tài liệu kiến trúc phần mềm và luồng hệ thống chuẩn doanh nghiệp, cài làm ứng dụng học offline trên Desktop và Mobile.';

  return `<!DOCTYPE html>
<html lang="vi" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(title)} | Tech Dev</title>
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)} | Tech Dev" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  <meta name="theme-color" content="#f6f6f3" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Tech Dev" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/png" sizes="192x192" href="${rootPrefix}assets/icon-192.png" />
  <link rel="icon" type="image/svg+xml" href="${rootPrefix}assets/app-icon.svg" />
  <link rel="apple-touch-icon" sizes="180x180" href="${rootPrefix}assets/apple-touch-icon.png" />
  <link rel="manifest" href="${rootPrefix}manifest.webmanifest" />
  <link rel="stylesheet" href="${rootPrefix}static/styles.css" />
</head>
<body data-root="${rootPrefix}" data-lesson-id="${lessonId}" data-book="${book}" class="${studyBar ? 'has-study-bar' : ''}">
  <a class="skip-link" href="#main-content">Chuyển tới nội dung chính</a>
  <div class="read-progress" id="readProgress" aria-hidden="true"></div>

  <header class="topbar">
    <div class="topbar-left">
      ${topbarLeftHtml}
    </div>
    <div class="topbar-right">
      <button type="button" class="search-trigger" id="searchTrigger" aria-label="Tìm kiếm">
        <span class="search-trigger-left">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <span class="search-label">${isPortal ? 'Tìm trong Tech Dev...' : 'Tìm bài học, thuật ngữ...'}</span>
        </span>
        <span class="kbd">Ctrl K</span>
      </button>
      <button type="button" class="nav-action-link" data-pwa-install="topbar" style="display:none;" title="Cài ứng dụng Tech Dev lên Desktop hoặc Mobile">Cài App</button>
      ${topbarRightProgress}
      <button type="button" class="icon-btn" id="themeToggle" aria-label="Đổi giao diện Sáng/Tối">🌙</button>
    </div>
  </header>

  <div class="app-shell">
    ${buildSidebarHtml(rootPrefix, activeId, book)}

    <main id="main-content" class="${mainClass}">
      <div class="${containerClass}">
        ${mobileTocHtml}
        ${decorateMobileTables(contentHtml)}
      </div>
    </main>

    ${tocHtml}
  </div>

  ${studyBarHtml}

  <!-- Global Search Modal -->
  <div class="modal-overlay" id="searchModal" role="dialog" aria-modal="true" aria-label="Tìm kiếm nhanh">
    <div class="search-modal">
      <div class="search-input-row">
        <input type="text" id="globalSearchInput" placeholder="Tìm Lifecycle, FormRequest, N+1, Policy, Service, Queue, AGENTS.md..." autocomplete="off" />
        <span class="kbd">ESC</span>
      </div>
      <div class="search-results" id="globalSearchResults"></div>
    </div>
  </div>

  <!-- SVG Zoom Lightbox -->
  <div class="lightbox-overlay" id="lightboxOverlay" role="dialog" aria-modal="true" aria-label="Phóng to sơ đồ kiến trúc">
    <div class="lightbox-bar">
      <strong id="lightboxTitle">Sơ đồ kiến trúc</strong>
      <div class="lightbox-controls">
        <button type="button" id="lbZoomOut" aria-label="Thu nhỏ">−</button>
        <button type="button" id="lbZoomReset" aria-label="Đặt lại 100%">100%</button>
        <button type="button" id="lbZoomIn" aria-label="Phóng to">+</button>
        <button type="button" id="lbClose" aria-label="Đóng">Đóng</button>
      </div>
    </div>
    <div class="lightbox-body">
      <img id="lightboxImg" src="" alt="Sơ đồ phóng to" />
    </div>
  </div>

  <button type="button" class="back-to-top" id="backToTopBtn" title="Lên đầu trang" aria-label="Quay lên đầu trang">↑</button>
  <div class="toast-banner" id="toastBanner" role="status" aria-live="polite"></div>

  <!-- Desktop & Mobile PWA Install Guide Modal -->
  <div class="modal-overlay" id="pwaInstallModal" role="dialog" aria-modal="true" aria-label="Hướng dẫn cài ứng dụng ra màn hình chính">
    <div class="pwa-modal">
      <div class="pwa-modal-head">
        <div class="pwa-modal-brand">
          <img src="${rootPrefix}assets/icon-192.png" alt="Tech Dev App Icon" />
          <div>
            <strong style="display:block;color:var(--text-strong);font-size:var(--text-body);">Cài Tech Dev thành ứng dụng</strong>
            <span style="font-size:var(--text-sm);color:var(--text-muted);">Mở toàn màn hình và đọc offline trên Desktop và Mobile</span>
          </div>
        </div>
        <button type="button" class="icon-btn" id="pwaCloseBtn" aria-label="Đóng">✕</button>
      </div>
      <div class="pwa-modal-body" id="pwaModalBody"></div>
    </div>
  </div>

  <script src="${rootPrefix}static/search-index.js"></script>
  ${lessonId ? `<script src="${rootPrefix}static/flow-labs.js"></script>` : ''}
  ${activeId === 'laravel-home' ? `<script src="${rootPrefix}static/overview-motion.js"></script>` : ''}
  <script src="${rootPrefix}static/app.js"></script>
</body>
</html>`;
}

function estimateReadMinutes(mdText) {
  const words = stripTags(mdText).split(/\s+/).filter(Boolean).length;
  return Math.max(6, Math.round(words / 210));
}

function stripMarkdown(md) {
  return stripTags(md)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/[*_~>|]+/g, ' ')
    .replace(/-{3,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSearchEntries(mdText, urlBase, category, pageTitle, toc) {
  const entries = [];
  const plainFull = stripMarkdown(mdText);
  entries.push({
    title: pageTitle,
    category,
    url: urlBase,
    text: plainFull.slice(0, 600),
  });

  const sections = mdText.split(/^##\s+/m);
  for (let sIdx = 1; sIdx < sections.length; sIdx++) {
    const chunk = sections[sIdx];
    const nl = chunk.indexOf('\n');
    const headingRaw = (nl === -1 ? chunk : chunk.slice(0, nl)).trim();
    const bodyRaw = nl === -1 ? '' : chunk.slice(nl + 1);
    const matchingToc = toc.find((t) => t.level === 2 && t.text === stripTags(renderInline(headingRaw, './')));
    const anchor = matchingToc ? `#${matchingToc.id}` : '';
    entries.push({
      title: `${pageTitle} → ${stripMarkdown(headingRaw)}`,
      category,
      url: urlBase + anchor,
      text: stripMarkdown(bodyRaw).slice(0, 1200),
    });
  }
  return entries;
}

function enhanceSvgWithFlowAnimation(svgText) {
  const pulses = [];
  let idx = 0;

  for (const m of svgText.matchAll(/<line\b([^>]*marker-end="url\([^"]+\)"[^>]*)\/?>/gi)) {
    const attrs = m[1];
    const x1 = Number((attrs.match(/\bx1="([^"]+)"/i) || [])[1]);
    const y1 = Number((attrs.match(/\by1="([^"]+)"/i) || [])[1]);
    const x2 = Number((attrs.match(/\bx2="([^"]+)"/i) || [])[1]);
    const y2 = Number((attrs.match(/\by2="([^"]+)"/i) || [])[1]);
    if (![x1, y1, x2, y2].every(Number.isFinite)) continue;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 18) continue;
    const stroke = ((attrs.match(/\bstroke="([^"]+)"/i) || [])[1] || '#fb7185').trim();
    const dur = Math.min(3.0, Math.max(1.4, dist / 140)).toFixed(2);
    const begin = ((idx * 0.24) % 1.8).toFixed(2);
    const pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
    pulses.push(
      `  <circle r="4" fill="${stroke}" opacity="0.9">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>` +
      `<circle r="2" fill="#ffffff" opacity="0.95">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>`
    );
    idx++;
  }

  for (const m of svgText.matchAll(/<path\b([^>]*marker-end="url\([^"]+\)"[^>]*)\/?>/gi)) {
    const attrs = m[1];
    const dMatch = attrs.match(/\bd="([^"]+)"/i);
    if (!dMatch) continue;
    const pathD = dMatch[1].trim();
    const stroke = ((attrs.match(/\bstroke="([^"]+)"/i) || [])[1] || '#38bdf8').trim();
    const dur = '2.20';
    const begin = ((idx * 0.25) % 1.9).toFixed(2);
    pulses.push(
      `  <circle r="4" fill="${stroke}" opacity="0.9">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>` +
      `<circle r="2" fill="#ffffff" opacity="0.95">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>`
    );
    idx++;
  }

  if (pulses.length === 0) return svgText;

  const extraCss = `
      @media (prefers-reduced-motion: reduce) {
        .flow-pulses { display: none; }
      }
  `;

  let enhanced = svgText;
  if (enhanced.includes('</style>')) {
    enhanced = enhanced.replace('</style>', `${extraCss}    </style>`);
  }
  const group = `\n  <g class="flow-pulses" pointer-events="none">\n${pulses.join('\n')}\n  </g>\n</svg>`;
  return enhanced.replace(/<\/svg>\s*$/i, group);
}

function cleanAndPrepareDist() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, 'lessons'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'assets-static'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'static'), { recursive: true });

  fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(DIST_DIR, 'static', 'styles.css'));
  fs.copyFileSync(path.join(__dirname, 'app.js'), path.join(DIST_DIR, 'static', 'app.js'));
  fs.copyFileSync(path.join(__dirname, 'flow-labs.js'), path.join(DIST_DIR, 'static', 'flow-labs.js'));
  fs.copyFileSync(path.join(__dirname, 'overview-motion.js'), path.join(DIST_DIR, 'static', 'overview-motion.js'));

  const svgFiles = fs.existsSync(ASSETS_SRC) ? fs.readdirSync(ASSETS_SRC) : [];
  let animatedCount = 0;
  for (const f of svgFiles) {
    const srcPath = path.join(ASSETS_SRC, f);
    if (f.endsWith('.svg')) {
      const rawSvg = fs.readFileSync(srcPath, 'utf8');
      fs.writeFileSync(path.join(DIST_DIR, 'assets-static', f), rawSvg, 'utf8');
      const animSvg = enhanceSvgWithFlowAnimation(rawSvg);
      if (animSvg !== rawSvg) animatedCount++;
      fs.writeFileSync(path.join(DIST_DIR, 'assets', f), animSvg, 'utf8');
    } else {
      fs.copyFileSync(srcPath, path.join(DIST_DIR, 'assets', f));
    }
  }

  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');
  return { copiedSvgs: svgFiles.length, animatedCount };
}

function build() {
  const startMs = Date.now();
  const { copiedSvgs, animatedCount } = cleanAndPrepareDist();
  const searchIndex = [];
  const enrichedLessons = [];

  // 1. Build 8 Lessons
  for (let idx = 0; idx < LESSON_META.length; idx++) {
    const meta = LESSON_META[idx];
    const mdPath = path.join(LESSONS_DIR, meta.file);
    const mdText = fs.readFileSync(mdPath, 'utf8');
    const h1Match = mdText.match(/^#\s+(.+)$/m);
    const fullTitle = h1Match ? h1Match[1].replace(/`/g, '').trim() : meta.shortTitle;
    const readMin = estimateReadMinutes(mdText);
    const part = PARTS.find((p) => p.lessons.includes(meta.num));

    const { html, toc, imgCount } = parseMarkdown(mdText, {
      rootPrefix: '../',
      pageSlug: meta.id,
      collectToc: true,
    });

    const prev = idx > 0 ? LESSON_META[idx - 1] : null;
    const next = idx < LESSON_META.length - 1 ? LESSON_META[idx + 1] : null;

    const lessonHtml = `
      <section class="lesson-hero">
        <div class="lesson-hero-top">
          <div class="breadcrumb">
            <a href="../index.html">Tech Dev</a>
            <span>›</span>
            <a href="../laravel.html">Laravel</a>
            <span>›</span>
            <span>${part.tag}</span>
          </div>
          <button type="button" class="btn btn-success" data-complete-toggle>○ Đánh dấu hoàn thành bài này</button>
        </div>
        <h1>${escapeHtml(fullTitle)}</h1>
        <a class="lesson-docs-link" href="${meta.docsUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(meta.docsLabel)} ↗</a>
        <div class="lesson-story-brief" aria-label="Câu chuyện mở đầu và cách Laravel giải quyết">
          <div class="lsb-block">
            <span class="psa-lbl psa-prob">Tình huống thực tế (MiniShop)</span>
            <p>${escapeHtml(meta.story)}</p>
          </div>
          <div class="lsb-block">
            <span class="psa-lbl psa-q">Câu hỏi cần gỡ</span>
            <p class="lsb-question">${escapeHtml(meta.question)}</p>
          </div>
          <div class="lsb-block">
            <span class="psa-lbl psa-sol">Cách Laravel giải quyết</span>
            <p>${escapeHtml(meta.solution)}</p>
          </div>
          <div class="lsb-block">
            <span class="psa-lbl psa-art">Thành phần sinh ra</span>
            <div class="psa-art-list">${meta.artifacts.map((a) => escapeHtml(a)).join(' · ')}</div>
          </div>
        </div>
        <div class="design-compare-pair" aria-label="So sánh thiết kế lỏ và thiết kế chuẩn">
          <div class="dc-card dc-bad">
            <span class="dc-title">Kiểu thiết kế lỏ hay gặp (cần tránh)</span>
            <p>${escapeHtml(meta.badDesign)}</p>
          </div>
          <div class="dc-card dc-good">
            <span class="dc-title">Cái hay khi thiết kế chuẩn Laravel</span>
            <p>${escapeHtml(meta.goodDesign)}</p>
          </div>
        </div>
      </section>

      <section id="interactiveFlowLab" class="flow-lab-host" aria-label="Mô phỏng luồng kiến trúc Laravel tương tác"></section>

      <article class="article-body">
        ${html}
      </article>

      <footer class="lesson-footer-nav">
        <div class="complete-banner">
          <div>
            <strong style="display:block;color:var(--text-strong);font-size:15.5px;">Đã nắm chắc luồng &amp; mẫu prompt của Bài ${meta.num}?</strong>
            <span style="font-size:13.5px;color:var(--text-muted);">Đánh dấu hoàn thành để tự động lưu tiến độ học tập ngay trên trình duyệt.</span>
          </div>
          <button type="button" class="btn btn-success" data-complete-toggle>○ Đánh dấu hoàn thành bài này</button>
        </div>
        <div class="prev-next-grid">
          ${
            prev
              ? `<a class="nav-card prev" href="./${prev.file.replace(/\.md$/, '.html')}">
                  <span class="nav-card-dir">← Bài trước</span>
                  <span class="nav-card-title">Bài ${prev.num}: ${escapeHtml(prev.shortTitle)}</span>
                </a>`
              : `<a class="nav-card prev" href="../laravel.html">
                  <span class="nav-card-dir">← Tổng quan môn</span>
                  <span class="nav-card-title">Quay lại Tổng quan Laravel</span>
                </a>`
          }
          ${
            next
              ? `<a class="nav-card next" href="./${next.file.replace(/\.md$/, '.html')}">
                  <span class="nav-card-dir">Bài tiếp theo →</span>
                  <span class="nav-card-title">Bài ${next.num}: ${escapeHtml(next.shortTitle)}</span>
                </a>`
              : `<a class="nav-card next" href="../docs/template-ai-rules-n-layer.html">
                  <span class="nav-card-dir">Thực chiến ngay →</span>
                  <span class="nav-card-title">Copy Template AGENTS.md Chuẩn N-Layer</span>
                </a>`
          }
        </div>
      </footer>
    `;

    const outHtmlName = meta.file.replace(/\.md$/, '.html');
    const pageHtml = buildPageShell({
      title: `Bài ${meta.num}: ${meta.shortTitle}`,
      description: meta.summary,
      rootPrefix: '../',
      activeId: meta.id,
      lessonId: meta.id,
      toc,
      contentHtml: lessonHtml,
      studyBar: {
        prevHref: prev ? `./${prev.file.replace(/\.md$/, '.html')}` : '../laravel.html',
        prevLabel: prev ? `Bài ${prev.num}` : 'Tổng quan',
        nextHref: next ? `./${next.file.replace(/\.md$/, '.html')}` : '../docs/template-ai-rules-n-layer.html',
        nextLabel: next ? `Bài ${next.num}` : 'AGENTS.md',
      },
    });

    fs.writeFileSync(path.join(DIST_DIR, 'lessons', outHtmlName), pageHtml, 'utf8');
    enrichedLessons.push({ ...meta, outHtmlName, readMin, imgCount, fullTitle });
    searchIndex.push(
      ...extractSearchEntries(mdText, `lessons/${outHtmlName}`, `Bài ${meta.num} · ${part.tag}`, `Bài ${meta.num}: ${meta.shortTitle}`, toc)
    );
  }

  // 2. Build 3 Reference Docs
  for (const doc of DOCS_META) {
    const mdPath = path.join(DOCS_DIR, doc.srcFile);
    const mdText = fs.readFileSync(mdPath, 'utf8');
    const h1Match = mdText.match(/^#\s+(.+)$/m);
    const fullTitle = h1Match ? h1Match[1].replace(/`/g, '').trim() : doc.shortTitle;

    const { html, toc } = parseMarkdown(mdText, {
      rootPrefix: '../',
      pageSlug: doc.id,
      collectToc: true,
    });

    const glossaryBar = doc.isGlossary
      ? `
        <div class="glossary-filter-bar">
          <span>🔍</span>
          <input type="text" id="glossaryFilterInput" placeholder="Lọc thuật ngữ hoặc từ khóa prompt (vd: FormRequest, Policy, N+1, Queue, Resource)..." autocomplete="off" />
          <span class="glossary-count" id="glossaryFilterCount"></span>
        </div>`
      : '';

    const docHtml = `
      <section class="lesson-hero">
        <div class="lesson-hero-top">
          <div class="breadcrumb">
            <a href="../index.html">Tech Dev</a>
            <span>›</span>
            <a href="../laravel.html">Laravel</a>
            <span>›</span>
            <span>${escapeHtml(doc.badge)}</span>
          </div>
        </div>
        <h1>${escapeHtml(fullTitle)}</h1>
        <p style="margin:0;color:var(--text-muted);font-size:14.5px;">${escapeHtml(doc.desc)}</p>
      </section>
      ${glossaryBar}
      <article class="article-body">
        ${html}
      </article>
    `;

    const pageHtml = buildPageShell({
      title: doc.shortTitle,
      description: doc.desc,
      rootPrefix: '../',
      activeId: doc.id,
      toc,
      contentHtml: docHtml,
      wide: !!doc.isGlossary,
    });

    fs.writeFileSync(path.join(DIST_DIR, 'docs', doc.outSlug), pageHtml, 'utf8');
    searchIndex.push(
      ...extractSearchEntries(mdText, `docs/${doc.outSlug}`, doc.badge, doc.shortTitle, toc)
    );
  }

  // 3. Build Laravel Hub Dashboard (laravel.html)
  const partsGridHtml = PARTS.map((part) => {
    const cards = part.lessons
      .map((num) => {
        const l = enrichedLessons.find((x) => x.num === num);
        const artifactsText = l.artifacts.map((a) => escapeHtml(a)).join(' · ');
        return `
          <a class="lesson-card" href="./lessons/${l.outHtmlName}" data-lesson-id="${l.id}" data-lesson-num="${l.num}">
            <div>
              <div class="lesson-card-top">
                <span class="lesson-num-text">Bài ${l.num}</span>
                <span class="lesson-status-text">Chưa học</span>
              </div>
              <h3>${escapeHtml(l.shortTitle)}</h3>
              <dl class="story-dl">
                <div class="story-row">
                  <dt class="story-k prob">Tình huống</dt>
                  <dd>${escapeHtml(l.story)}</dd>
                </div>
                <div class="story-row">
                  <dt class="story-k q">Thắc mắc</dt>
                  <dd class="story-q-text">${escapeHtml(l.question)}</dd>
                </div>
                <div class="story-row">
                  <dt class="story-k sol">Laravel gỡ</dt>
                  <dd>${escapeHtml(l.solution)}</dd>
                </div>
                <div class="story-row">
                  <dt class="story-k art">Sinh ra</dt>
                  <dd class="story-artifacts-line">${artifactsText}</dd>
                </div>
              </dl>
            </div>
          </a>`;
      })
      .join('');

    return `
      <section class="part-section" id="${part.id}">
        <div class="part-header">
          <h2>${escapeHtml(part.title)}</h2>
          <p class="part-desc">${escapeHtml(part.desc)}</p>
        </div>
        <div class="cards-grid">${cards}</div>
      </section>`;
  }).join('');

  const docsCardsHtml = DOCS_META.map(
    (d) => `
      <a class="lesson-card" href="./docs/${d.outSlug}">
        <div>
          <h3>${escapeHtml(d.shortTitle)}</h3>
          <p>${escapeHtml(d.desc)}</p>
        </div>
      </a>`
  ).join('');

  const homeHtml = `
    <header class="editorial-hero">
      <h1>Tổng quan Laravel và kiến trúc N-Layer</h1>
      <p class="editorial-lead">
        Nắm rõ Laravel là gì, cách cài đặt dự án, ý nghĩa các lệnh Terminal cơ bản và bức tranh móc nối 4 tầng N-Layer trước khi vào 8 bài chuyên sâu.
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#laravel-la-gi">Đọc Tổng quan &amp; Cài đặt ↓</a>
        <a class="inline-nav-link" id="resumeLessonLink" href="./lessons/${enrichedLessons[0].outHtmlName}" style="display:none;">Tiếp tục Bài 1 →</a>
        <a class="inline-nav-link" href="#cai-dat-laravel">Yêu cầu &amp; Cài đặt</a>
        <a class="inline-nav-link" href="#terminal-co-ban">Lệnh Terminal</a>
        <a class="inline-nav-link" href="#bon-tang-n-layer">4 tầng N-Layer</a>
        <a class="inline-nav-link" href="#an-toan-thong-tin">An toàn thông tin</a>
        <a class="inline-nav-link" href="#lo-trinh-8-bai">Lộ trình 8 bài</a>
      </div>
    </header>

    <section class="what-is-laravel" id="laravel-la-gi" aria-label="Laravel là gì và ưu điểm so với PHP thuần">
      <div class="part-header">
        <h2>1. Laravel là gì và hơn PHP thuần ở điểm nào?</h2>
        <p class="part-desc">Nếu <strong>PHP thuần</strong> giống như mua gạch, xi măng và dây điện rời về tự xây nhà từ bãi đất trống, thì <strong>Laravel</strong> là bộ khung nhà thông minh đã lắp sẵn hệ thống điện, nước, khóa an ninh và bản vẽ chuẩn. Bạn và AI chỉ cần tập trung xây nghiệp vụ thay vì chế lại từng ổ khóa từ đầu.</p>
      </div>
      <div class="table-wrap">
        <table class="md-table compare-table">
          <thead>
            <tr>
              <th style="width:22%;">Khía cạnh</th>
              <th style="width:39%;">PHP thuần (tự code từ đầu)</th>
              <th style="width:39%;">Laravel (framework chuẩn hệ sinh thái)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Định tuyến và bảo mật</strong></td>
              <td>Tự viết <code>if ($_SERVER['REQUEST_URI'])</code>, tự xử lý token, dễ sót lỗ hổng SQL Injection, CSRF hoặc Mass Assignment.</td>
              <td>Có sẵn <strong>Routing</strong>, <strong>Middleware</strong> (<code>auth:sanctum</code>, <code>throttle</code>), <strong>FormRequest</strong> và bảo vệ CSRF/SQLi mặc định.</td>
            </tr>
            <tr>
              <td><strong>Làm việc với Database</strong></td>
              <td>Tự nối <code>PDO</code>, tự ghép chuỗi SQL dễ lỗi; mỗi lần thêm cột phải gửi file <code>.sql</code> chạy tay cho từng máy.</td>
              <td>Có <strong>Eloquent ORM</strong> (quan hệ bảng, nạp trước <code>with()</code>) cùng <strong>Migrations</strong> quản lý phiên bản DB như Git.</td>
            </tr>
            <tr>
              <td><strong>Tác vụ nền và Cron</strong></td>
              <td>Gửi email hay xuất báo cáo ngay trong request làm web treo 5 giây; cài cronjob rời rạc trên server khó theo dõi lỗi.</td>
              <td>Tích hợp sẵn <strong>Events</strong>, <strong>Queues / Jobs</strong> (tự retry khi lỗi mạng) và <strong>Task Scheduler</strong> tập trung ngay trong code.</td>
            </tr>
            <tr>
              <td><strong>Hiệu quả Vibe-Code AI</strong></td>
              <td>Mỗi phiên chat AI tự bịa một kiểu thư mục khác nhau, dự án lớn lên nhanh chóng biến thành code chắp vá khó sửa.</td>
              <td>Có quy ước kiến trúc đồng nhất toàn cầu (<em>Convention over Configuration</em>): gọi đúng từ khóa Laravel là AI sinh code sạch và nhất quán.</td>
            </tr>
            <tr>
              <td><strong>Kiểm thử và mở rộng</strong></td>
              <td>Phải tự dựng bộ test; người mới vào đội mất nhiều tuần đọc hiểu cấu trúc tự chế của người viết trước.</td>
              <td>Có sẵn <strong>Feature Tests</strong> (<code>php artisan test</code>) chạy kiểm chứng toàn luồng trong vài giây; bất kỳ dev Laravel nào mở repo cũng hiểu ngay.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="setup-section" id="cai-dat-laravel" aria-label="Yêu cầu hệ thống và cách cài đặt dự án Laravel">
      <div class="part-header">
        <h2>2. Yêu cầu hệ thống và cách cài đặt dự án Laravel đầu tiên</h2>
        <p class="part-desc">Trước khi học luồng code, bạn cần đảm bảo máy tính đủ điều kiện cài đặt và chạy được một dự án Laravel thật. Mọi thông số bên dưới bám sát tài liệu gốc <code>laravel.com/docs/installation</code>.</p>
      </div>

      <h3 class="sub-section-title">2.1. Yêu cầu hệ thống cần chuẩn bị (Prerequisites)</h3>
      <div class="table-wrap" style="margin-bottom:22px;">
        <table class="md-table compare-table">
          <thead>
            <tr>
              <th style="width:22%;">Thành phần</th>
              <th style="width:24%;">Phiên bản yêu cầu</th>
              <th style="width:54%;">Vai trò và lưu ý khi cài đặt</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>PHP + Extensions</strong></td>
              <td><code>PHP &gt;= 8.2</code> (nên dùng <code>8.3 / 8.4</code>)</td>
              <td>Ngôn ngữ lõi chạy Laravel 11/12+. Bắt buộc bật sẵn các extension: <code>pdo_sqlite</code> (hoặc <code>pdo_mysql</code>), <code>mbstring</code>, <code>openssl</code>, <code>fileinfo</code>, <code>curl</code>, <code>xml</code>, <code>zip</code>, <code>bcmath</code>, <code>ctype</code>.</td>
            </tr>
            <tr>
              <td><strong>Composer</strong></td>
              <td><code>Composer &gt;= 2.x</code></td>
              <td>Trình quản lý thư viện PHP (tương tự <code>npm</code> bên Node.js), dùng để tải khung Laravel, Sanctum và sinh cơ chế tự nạp class (<code>vendor/autoload.php</code>).</td>
            </tr>
            <tr>
              <td><strong>Database</strong></td>
              <td><code>SQLite</code> (mặc định) hoặc <code>MySQL 8+</code> / <code>PostgreSQL 15+</code></td>
              <td>Khi mới học chỉ cần <strong>SQLite</strong> (chạy ngay bằng 1 file <code>database/database.sqlite</code>, không cần cài server DB). Khi lên Production dùng MySQL/PostgreSQL kèm <strong>Redis</strong> cho Queue và Cache.</td>
            </tr>
            <tr>
              <td><strong>Node.js và NPM</strong></td>
              <td><code>Node &gt;= 20 LTS</code></td>
              <td>Cần thiết nếu bạn dùng giao diện Blade/Vite hoặc chạy lệnh gộp <code>composer run dev</code>. Nếu chỉ học API backend thuần với <code>php artisan serve</code> thì có thể cài sau.</td>
            </tr>
            <tr>
              <td><strong>Git và IDE</strong></td>
              <td><code>Git</code> + VS Code / Cursor / PhpStorm</td>
              <td>Quản lý lịch sử code và làm việc với AI; trên VS Code/Cursor nên cài thêm extension <strong>PHP Intelephense</strong> và <strong>Laravel Official Extension</strong> để nhảy nhanh giữa các file.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="sub-section-title">2.2. Chọn cách cài môi trường và kiểm tra máy</h3>
      <div class="setup-options-grid">
        <div class="setup-option-card">
          <h3>Cách A: Dùng Laravel Herd (Khuyên dùng cho người mới)</h3>
          <p>Tải <strong>Laravel Herd</strong> (miễn phí cho cả Windows và macOS tại <code>herd.laravel.com</code>). Cài 1 lần duy nhất sẽ có sẵn <strong>PHP 8.3/8.4</strong>, toàn bộ extension cần thiết, <strong>Composer</strong> và <strong>Laravel Installer</strong> mà không phải cấu hình tay <code>php.ini</code> hay biến PATH.</p>
        </div>
        <div class="setup-option-card">
          <h3>Cách B: Cài thủ công hoặc dùng Docker (Laravel Sail)</h3>
          <p>Nếu tự cài PHP + Composer (hoặc dùng Laragon / XAMPP trên Windows, Homebrew trên macOS), hãy chạy lệnh kiểm tra bên dưới để chắc chắn máy đã nhận đúng phiên bản. Nếu dùng Docker Desktop, Laravel tích hợp sẵn <strong>Laravel Sail</strong> để chạy môi trường Linux đồng nhất.</p>
        </div>
      </div>

      <div class="code-block-wrap">
        <div class="code-block-header"><span>bash · Bước 1: Kiểm tra máy đã đủ yêu cầu chưa</span><button type="button" class="copy-code-btn">Sao chép</button></div>
        <pre><code class="language-bash"># Kiểm tra phiên bản PHP (phải từ 8.2 trở lên) và Composer (từ 2.x)
php -v
composer -V

# Kiểm tra các extension PHP đang bật (tìm pdo_sqlite, mbstring, openssl, zip, curl)
php -m

# Kiểm tra thêm Node.js và Git
node -v
git --version</code></pre>
      </div>

      <h3 class="sub-section-title">2.3. Khởi tạo và chạy dự án đầu tiên trong 2 phút</h3>
      <div class="code-block-wrap">
        <div class="code-block-header"><span>bash · Bước 2: Tạo dự án mới MiniShop và bật API</span><button type="button" class="copy-code-btn">Sao chép</button></div>
        <pre><code class="language-bash"># 1. Cài công cụ khởi tạo dự án Laravel (chỉ cần chạy 1 lần trên máy)
composer global require laravel/installer

# 2. Tạo dự án mới tên minishop (Starter Kit: None nếu làm API, Database: SQLite)
laravel new minishop
# (Nếu chưa cài laravel installer, dùng thay thế: composer create-project laravel/laravel minishop)

# 3. Đi vào thư mục dự án và bật tầng API (tạo sẵn routes/api.php + Sanctum)
cd minishop
php artisan install:api

# 4. Chạy Migration để tạo các bảng mặc định vào database
php artisan migrate

# 5. Khởi chạy server cục bộ và mở trình duyệt tại http://127.0.0.1:8000
php artisan serve</code></pre>
      </div>

      <div class="setup-notes">
        <p><strong>4 file và thư mục cần nhìn ngay sau khi tạo xong:</strong> <code>.env</code> chứa thông số kết nối DB và <code>APP_KEY</code> (tuyệt đối không đẩy lên Git), <code>database/database.sqlite</code> giúp bạn chạy thật ngay mà chưa cần cài MySQL, <code>vendor/</code> chứa toàn bộ thư viện Composer vừa tải về, và <code>artisan</code> ở thư mục gốc chính là công cụ dòng lệnh để bạn điều khiển toàn bộ dự án.</p>
      </div>

      <div class="setup-troubleshoot">
        <h3 class="sub-section-title">2.4. 4 lỗi cài đặt hay gặp nhất và cách xử lý trong 30 giây</h3>
        <ul class="troubleshoot-list">
          <li><strong>Báo lỗi <code>laravel: command not found</code>:</strong> Chưa thêm thư mục Composer global <code>bin</code> vào biến môi trường PATH. Cách nhanh nhất là chạy thay thế bằng <code>composer create-project laravel/laravel minishop</code>.</li>
          <li><strong>Báo lỗi <code>could not find driver (sqlite/mysql)</code>:</strong> Mở file <code>php.ini</code> (tìm đường dẫn bằng <code>php --ini</code>), xóa dấu <code>;</code> ở đầu các dòng <code>extension=pdo_sqlite</code>, <code>extension=sqlite3</code>, <code>extension=zip</code>, <code>extension=fileinfo</code> rồi lưu lại.</li>
          <li><strong>Báo lỗi <code>No application encryption key has been specified</code>:</strong> Chạy <code>php artisan key:generate</code> để sinh mã khóa vào dòng <code>APP_KEY=</code> trong file <code>.env</code>.</li>
          <li><strong>Khi kéo (clone) một dự án Laravel có sẵn từ GitHub về máy:</strong> Chạy đúng 4 lệnh theo thứ tự: <code>composer install</code> → sao chép <code>.env.example</code> thành <code>.env</code> → <code>php artisan key:generate</code> → <code>php artisan migrate</code>.</li>
        </ul>
      </div>

      <div class="design-compare-pair" aria-label="So sánh cách khởi tạo và thao tác thủ công với chuẩn Laravel">
        <div class="dc-card dc-bad">
          <span class="dc-title">Cách làm lỏ hay gặp</span>
          <p>Tự tạo file PHP trống bằng tay nên hay gõ sai <code>namespace</code>, đẩy thẳng file <code>.env</code> chứa mật khẩu lên Git, hoặc tự mở phpMyAdmin bấm thêm cột thủ công khiến đồng đội kéo code về là sập ngay.</p>
        </div>
        <div class="dc-card dc-good">
          <span class="dc-title">Cái hay của Artisan và Migrations</span>
          <p>Lệnh <code>php artisan make:*</code> đặt đúng thư mục và nạp sẵn khung class chuẩn 100%; <code>php artisan migrate</code> biến cấu trúc DB thành code theo phiên bản nên máy nào kéo về chạy 1 lệnh là giống hệt nhau.</p>
        </div>
      </div>
    </section>

    <section class="terminal-section" id="terminal-co-ban" aria-label="Ý nghĩa các lệnh Terminal cơ bản trong Laravel">
      <div class="part-header">
        <h2>3. Ý nghĩa các lệnh Terminal cơ bản (Artisan và Composer)</h2>
        <p class="part-desc">Trong Laravel, bạn hầu như không tự tạo file rỗng bằng tay mà dùng <strong>Artisan CLI</strong> (<code>php artisan ...</code>) để sinh đúng khung class vào đúng thư mục chuẩn. Nắm bảng lệnh này giúp bạn đọc hiểu mọi lệnh AI gợi ý trước khi bấm Enter.</p>
      </div>

      <div class="table-wrap">
        <table class="md-table terminal-table">
          <thead>
            <tr>
              <th style="width:36%;">Lệnh Terminal</th>
              <th style="width:18%;">Nhóm / Tầng</th>
              <th style="width:46%;">Ý nghĩa thực tế và khi nào cần chạy</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>php artisan serve</code></td>
              <td>Khởi chạy</td>
              <td>Mở máy chủ phát triển tại <code>http://127.0.0.1:8000</code> để gọi thử API bằng Postman hoặc trình duyệt.</td>
            </tr>
            <tr>
              <td><code>composer run dev</code></td>
              <td>Khởi chạy</td>
              <td>Lệnh gộp của Laravel 11/12+: chạy song song server PHP, Queue Worker, màn hình đọc log (Pail) và Vite chỉ trong 1 cửa sổ.</td>
            </tr>
            <tr>
              <td><code>php artisan install:api</code></td>
              <td>Cấu hình API</td>
              <td>Tạo file <code>routes/api.php</code> và cài sẵn gói xác thực token <strong>Sanctum</strong> cho các ứng dụng backend API.</td>
            </tr>
            <tr>
              <td><code>php artisan route:list</code></td>
              <td>Kiểm tra luồng</td>
              <td>In bảng toàn bộ URL, HTTP Method, Middleware đang gắn và Controller đích; dùng để soi xem AI đã nối đúng route chưa.</td>
            </tr>
            <tr>
              <td><code>php artisan tinker</code></td>
              <td>Thử nghiệm</td>
              <td>Mở cửa sổ gõ trực tiếp code PHP và truy vấn Eloquent Model (ví dụ <code>Order::count()</code>) để kiểm tra DB ngay tức thì.</td>
            </tr>
            <tr>
              <td><code>php artisan make:request StoreOrderRequest</code></td>
              <td>Tầng 1 (Guard)</td>
              <td>Sinh file <code>app/Http/Requests/StoreOrderRequest.php</code> chứa luật validate dữ liệu đầu vào trước khi tới Controller.</td>
            </tr>
            <tr>
              <td><code>php artisan make:controller OrderController --api</code></td>
              <td>Tầng 2 (Presentation)</td>
              <td>Sinh file Controller mỏng trong <code>app/Http/Controllers/</code> với sẵn 5 hàm chuẩn REST (<code>index, store, show, update, destroy</code>).</td>
            </tr>
            <tr>
              <td><code>php artisan make:resource OrderResource</code></td>
              <td>Tầng 2 (Presentation)</td>
              <td>Sinh lớp <code>app/Http/Resources/OrderResource.php</code> dùng để lọc cột nhạy cảm và cố định cấu trúc JSON trả về Client.</td>
            </tr>
            <tr>
              <td><code>php artisan make:policy OrderPolicy --model=Order</code></td>
              <td>Tầng 3 (Business)</td>
              <td>Sinh lớp <code>app/Policies/OrderPolicy.php</code> gắn sẵn quy tắc phân quyền xem, sửa, xóa cho từng bản ghi <code>Order</code>.</td>
            </tr>
            <tr>
              <td><code>php artisan make:job SendInvoiceJob</code></td>
              <td>Tầng 3 (Async)</td>
              <td>Sinh lớp <code>app/Jobs/SendInvoiceJob.php</code> để đẩy các tác vụ chậm (gửi mail, gọi ERP) sang chạy nền không làm treo API.</td>
            </tr>
            <tr>
              <td><code>php artisan make:model Order -m</code></td>
              <td>Tầng 4 (Data)</td>
              <td>Tạo cùng lúc Eloquent Model <code>app/Models/Order.php</code> và file Migration trong <code>database/migrations/</code> (cờ <code>-m</code>).</td>
            </tr>
            <tr>
              <td><code>php artisan migrate</code></td>
              <td>Database</td>
              <td>Thực thi các file Migration mới để tạo hoặc sửa bảng trong DB; khi dev muốn làm sạch và nạp dữ liệu mẫu thì dùng <code>migrate:fresh --seed</code>.</td>
            </tr>
            <tr>
              <td><code>php artisan queue:work</code></td>
              <td>Chạy nền</td>
              <td>Bật tiến trình Worker lắng nghe hàng đợi để thực thi các Job đã đẩy vào Queue (nếu quên bật lệnh này, email chạy nền sẽ nằm chờ mãi).</td>
            </tr>
            <tr>
              <td><code>php artisan test</code></td>
              <td>Kiểm thử</td>
              <td>Chạy toàn bộ Feature và Unit Tests trong <code>tests/</code> để chứng minh code mới không làm vỡ tính năng cũ.</td>
            </tr>
            <tr>
              <td><code>php artisan optimize:clear</code></td>
              <td>Xóa bộ nhớ đệm</td>
              <td>Xóa sạch cache cấu hình, route và view; chạy ngay khi bạn vừa sửa file <code>.env</code> mà thấy hệ thống chưa nhận giá trị mới.</td>
            </tr>
            <tr>
              <td><code>composer install</code> / <code>composer require</code></td>
              <td>Quản lý gói PHP</td>
              <td><code>install</code> cài đủ thư viện khi mới clone repo về máy; <code>require &lt;tên-gói&gt;</code> dùng để cài thêm thư viện mới vào <code>composer.json</code>.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="toan-canh-luong" aria-label="Hoạt ảnh toàn cảnh luồng Laravel N-Layer" style="margin-bottom:44px;">
      <div class="part-header">
        <h2>4. Hoạt ảnh toàn cảnh: Request chảy qua Laravel như thế nào?</h2>
        <p class="part-desc">Sau khi đã biết Laravel là gì và lệnh tạo từng thành phần, hãy xem 4 cảnh minh họa cách <code>AppServiceProvider</code> nạp sẵn dịch vụ lúc khởi động và cách 1 request đặt hàng đi xuyên qua 4 tầng N-Layer.</p>
      </div>
      <div id="overviewMotionPlayer" class="mc-host"></div>
    </section>

    <section id="bon-tang-n-layer" aria-label="Bản đồ 4 tầng N-Layer trong Laravel">
      <div class="part-header">
        <h2>5. 4 tầng N-Layer trong Laravel: Mỗi thành phần làm gì và tạo bằng lệnh nào?</h2>
        <p class="part-desc">Bản đồ ánh xạ rõ từng thành phần, thư mục chứa file, lệnh terminal sinh file và vai trò cụ thể để bạn chỉ đạo AI đặt đúng code vào đúng tầng.</p>
      </div>
      <div class="nlayer-grid">
        <div class="nlayer-box layer-1">
          <div class="nlayer-box-head">
            <h3>Tầng 1: Entry và Guard</h3>
            <a class="nlayer-jump" href="./lessons/bai-03-entry-layer-routing-middleware-form-request.html">Bài 3 →</a>
          </div>
          <p class="nlayer-role">Chặn cửa, xác thực và lọc sạch dữ liệu trước khi vào nghiệp vụ.</p>
          <ul class="nlayer-items">
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Routes</span><code>routes/api.php</code></div>
              <p>Bản đồ URL: nhận đường dẫn như <code>POST /api/v1/orders</code> và điều hướng tới đúng Controller. Tạo sẵn qua <code>php artisan install:api</code>.</p>
            </li>
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Middleware</span><code>bootstrap/app.php</code></div>
              <p>Lớp bảo vệ dùng chung: kiểm tra token đăng nhập (<code>auth:sanctum</code>) và chống spam (<code>throttle</code>). Tạo riêng bằng <code>php artisan make:middleware</code>.</p>
            </li>
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">FormRequest</span><code>app/Http/Requests/</code></div>
              <p>Soát dữ liệu đầu vào: sai định dạng trả ngay <code>422</code>, chỉ cho lọt trường sạch qua <code>$request-&gt;validated()</code>. Tạo bằng <code>php artisan make:request</code>.</p>
            </li>
          </ul>
          <div class="nlayer-contrast">
            <p><strong class="nc-bad">Thiết kế lỏ:</strong> Viết logic dài trực tiếp trong <code>routes/api.php</code> và lưu thẳng <code>$request-&gt;all()</code>, mở toang lỗ hổng sửa giá 0 đồng và spam sập API.</p>
            <p><strong class="nc-good">Cái hay:</strong> Rác và người lạ bị chặn ngay từ cổng trước khi chạm tới nghiệp vụ hay DB; đổi luật kiểm tra chỉ cần mở đúng 1 file FormRequest.</p>
          </div>
        </div>

        <div class="nlayer-box layer-2">
          <div class="nlayer-box-head">
            <h3>Tầng 2: Presentation</h3>
            <a class="nlayer-jump" href="./lessons/bai-04-presentation-controller-api-resource-n-layer.html">Bài 4 →</a>
          </div>
          <p class="nlayer-role">Nhận yêu cầu đã sạch, điều phối mỏng và chuẩn hóa dữ liệu trả ra.</p>
          <ul class="nlayer-items">
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Thin Controller</span><code>app/Http/Controllers/</code></div>
              <p>Nhạc trưởng mỏng dưới 20 dòng: kiểm quyền, gọi tầng Business và trả phản hồi; không chứa query DB hay luật tính toán. Tạo bằng <code>php artisan make:controller --api</code>.</p>
            </li>
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">API Resource</span><code>app/Http/Resources/</code></div>
              <p>Khuôn đóng gói JSON đầu ra: che giấu cột DB nhạy cảm (giá vốn, ghi chú nội bộ) và chặn lỗi N+1 bằng <code>whenLoaded()</code>. Tạo bằng <code>php artisan make:resource</code>.</p>
            </li>
          </ul>
          <div class="nlayer-contrast">
            <p><strong class="nc-bad">Thiết kế lỏ:</strong> Nhồi 200 dòng logic vào Fat Controller rồi <code>return response()-&gt;json($model)</code> trực tiếp làm lộ mật khẩu/giá vốn và không tái sử dụng được ở nơi khác.</p>
            <p><strong class="nc-good">Cái hay:</strong> Controller đọc 3 giây là hiểu toàn bộ luồng; API Resource khóa chặt hợp đồng JSON giúp đổi tên cột DB nội bộ mà không làm vỡ app Mobile/Web.</p>
          </div>
        </div>

        <div class="nlayer-box layer-3">
          <div class="nlayer-box-head">
            <h3>Tầng 3: Business Logic</h3>
            <a class="nlayer-jump" href="./lessons/bai-04-presentation-controller-api-resource-n-layer.html">Bài 4 &amp; 6 →</a>
          </div>
          <p class="nlayer-role">Trái tim xử lý luật nghiệp vụ, phân quyền bản ghi và tách việc nặng.</p>
          <ul class="nlayer-items">
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Action / Service</span><code>app/Actions/ · app/Services/</code></div>
              <p>Chứa luật nghiệp vụ thật (tính tiền, trừ tồn kho, bọc <code>DB::transaction</code>), không phụ thuộc HTTP để dùng lại mọi nơi. Tạo bằng <code>php artisan make:class Actions/CreateOrderAction</code>.</p>
            </li>
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Policy</span><code>app/Policies/</code></div>
              <p>Quy tắc phân quyền theo từng bản ghi: xác định user này có đúng là chủ đơn để xem, sửa hoặc hủy hay không. Tạo bằng <code>php artisan make:policy --model=Order</code>.</p>
            </li>
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Events và Jobs</span><code>app/Events/ · app/Jobs/</code></div>
              <p>Phát sự kiện sau khi lưu DB (<code>afterCommit()</code>) và đẩy việc nặng sang Queue Worker chạy ngầm. Tạo bằng <code>php artisan make:event</code> và <code>make:job</code>.</p>
            </li>
          </ul>
          <div class="nlayer-contrast">
            <p><strong class="nc-bad">Thiết kế lỏ:</strong> Truyền thẳng <code>Request</code> vào Service, bỏ quên kiểm tra chủ sở hữu (lỗi IDOR) và gửi email ngay trong request làm khách đợi xoay vòng 5 giây.</p>
            <p><strong class="nc-good">Cái hay:</strong> Một file Action sạch chạy lại được cho cả API, Queue lẫn CLI; Policy chặn xem trộm dữ liệu; Queue giúp API trả lời trong ~40ms và tự retry khi đối tác lỗi.</p>
          </div>
        </div>

        <div class="nlayer-box layer-4">
          <div class="nlayer-box-head">
            <h3>Tầng 4: Data Access</h3>
            <a class="nlayer-jump" href="./lessons/bai-05-data-layer-eloquent-relationships-migrations.html">Bài 5 →</a>
          </div>
          <p class="nlayer-role">Lưu trữ dữ liệu, khai báo quan hệ bảng và quản lý phiên bản schema.</p>
          <ul class="nlayer-items">
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Eloquent Model</span><code>app/Models/</code></div>
              <p>Đại diện cho bảng DB: khai báo <code>$fillable</code> chống Mass Assignment, quan hệ bảng và nạp trước <code>with()</code> diệt lỗi N+1. Tạo bằng <code>php artisan make:model Order -m</code>.</p>
            </li>
            <li>
              <div class="nlayer-item-head"><span class="nlayer-term">Migrations</span><code>database/migrations/</code></div>
              <p>Quản lý lịch sử cấu trúc DB bằng code: tạo bảng, khóa ngoại và đánh Index đồng bộ cho cả nhóm. Tạo bằng <code>php artisan make:migration</code> và chạy qua <code>php artisan migrate</code>.</p>
            </li>
          </ul>
          <div class="nlayer-contrast">
            <p><strong class="nc-bad">Thiết kế lỏ:</strong> Để trống <code>$guarded = []</code>, quên <code>with()</code> sinh 101 câu SQL cho 100 đơn hàng, và trừ tồn kho không bọc <code>DB::transaction</code> + <code>lockForUpdate()</code> gây âm kho.</p>
            <p><strong class="nc-good">Cái hay:</strong> Eloquent đọc mượt như tiếng Anh nhưng vẫn siêu nhanh nhờ Eager Loading; bật <code>shouldBeStrict()</code> tự báo lỗi ngay trên local nếu AI quên tối ưu query.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="wiring-section" id="moc-noi-7-mat-xich" aria-label="Sợi dây móc nối 7 mắt xích trong Laravel">
      <div class="part-header">
        <h2>6. Các thành phần móc nối với nhau như thế nào khi chạy thật?</h2>
        <p class="part-desc">Đừng học từng file rời rạc. Hãy lần theo đúng 7 mắt xích từ lúc anh Minh bấm <code>POST /api/v1/orders</code> đến khi nhận biên lai để thấy file trước gọi file sau bằng sợi dây nào.</p>
      </div>
      <ol class="wiring-chain">
        <li class="wiring-step">
          <div class="wiring-node">1</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>URL gặp bản đồ định tuyến</strong><code>routes/api.php</code></div>
            <p>Khách gửi <code>POST /api/v1/orders</code>. Laravel mở <code>routes/api.php</code> thấy dòng <code>Route::post('/orders', [OrderController::class, 'store'])-&gt;middleware('auth:sanctum')</code> nên biết chính xác phải đi qua chốt nào và gọi hàm nào.</p>
            <div class="wiring-link-note">Sợi dây móc sang bước 2: gắn <code>-&gt;middleware('auth:sanctum')</code> trên chính route đó.</div>
          </div>
        </li>
        <li class="wiring-step">
          <div class="wiring-node">2</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>Chốt bảo vệ xác thực và chống spam</strong><code>bootstrap/app.php (Middleware)</code></div>
            <p>Middleware chạy trước Controller: kiểm tra Bearer Token hợp lệ (sai trả ngay <code>401</code>), kiểm tra tốc độ gọi (vượt ngưỡng trả <code>429</code>), rồi gắn sẵn thông tin người dùng vào <code>$request-&gt;user()</code>.</p>
            <div class="wiring-link-note">Sợi dây móc sang bước 3: gọi <code>$next($request)</code> để mở cửa cho request đi tới Controller.</div>
          </div>
        </li>
        <li class="wiring-step">
          <div class="wiring-node">3</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>Cửa soát phiếu tự động kích hoạt</strong><code>app/Http/Requests/StoreOrderRequest.php</code></div>
            <p>Trước khi chạy dòng code đầu tiên trong <code>OrderController::store()</code>, Laravel thấy tham số có type-hint <code>StoreOrderRequest $request</code> nên tự động chạy <code>rules()</code> kiểm tra JSON. Thiếu trường hoặc sai kiểu sẽ trả ngay <code>422</code>.</p>
            <div class="wiring-link-note">Sợi dây móc sang bước 4: dữ liệu sạch được đóng gói vào <code>$request-&gt;validated()</code> đưa vào Controller.</div>
          </div>
        </li>
        <li class="wiring-step">
          <div class="wiring-node">4</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>Container lắp sẵn đồ nghề vào Thin Controller</strong><code>app/Http/Controllers/OrderController.php</code></div>
            <p>Nhờ <code>__construct(CreateOrderAction $action)</code>, Service Container tự khởi tạo Action (cùng cổng thanh toán đã <code>bind()</code> trong <code>AppServiceProvider</code> lúc app start) rồi thả thẳng vào Controller mà bạn không cần gõ <code>new</code>.</p>
            <div class="wiring-link-note">Sợi dây móc sang bước 5: Controller gọi <code>Gate::authorize('create', Order::class)</code> để kiểm quyền.</div>
          </div>
        </li>
        <li class="wiring-step">
          <div class="wiring-node">5</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>Phân quyền tự khớp theo tên Model</strong><code>app/Policies/OrderPolicy.php</code></div>
            <p>Laravel có cơ chế Auto-Discovery: thấy bạn kiểm tra quyền trên Model <code>Order</code>, framework tự động tìm đúng file <code>OrderPolicy</code> và chạy hàm cùng tên (<code>create</code>, <code>view</code>, <code>cancel</code>). Không đủ quyền sẽ chặn ngay bằng <code>403</code>.</p>
            <div class="wiring-link-note">Sợi dây móc sang bước 6: vượt qua Policy, Controller gọi <code>$this-&gt;action-&gt;execute($user, $validated)</code>.</div>
          </div>
        </li>
        <li class="wiring-step">
          <div class="wiring-node">6</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>Tầng Business xử lý và ghi DB qua Model</strong><code>app/Actions/CreateOrderAction.php → app/Models/Order.php</code></div>
            <p>Action bọc <code>DB::transaction()</code>, gọi Model <code>Product::lockForUpdate()</code> để trừ kho an toàn và Model <code>Order</code> để lưu đơn (quy ước tên số ít <code>Order</code> tự nối bảng <code>orders</code>). Lưu xong mới bắn <code>OrderCreated::dispatch()-&gt;afterCommit()</code> sang Queue chạy nền.</p>
            <div class="wiring-link-note">Sợi dây móc sang bước 7: Action <code>return $order</code> ngược lên cho Controller.</div>
          </div>
        </li>
        <li class="wiring-step">
          <div class="wiring-node">7</div>
          <div class="wiring-body">
            <div class="wiring-head"><strong>Khuôn JSON lọc cột nhạy cảm trả về Client</strong><code>app/Http/Resources/OrderResource.php</code></div>
            <p>Controller bọc bản ghi <code>$order</code> vào <code>new OrderResource($order)</code>. Resource chạy <code>toArray()</code> chỉ lấy đúng các trường được phép công khai, giấu sạch cột nội bộ rồi trả HTTP <code>201 Created</code> về điện thoại anh Minh sau khoảng 38ms.</p>
            <div class="wiring-link-note">Kết thúc luồng HTTP đồng bộ; trong hậu trường Redis Worker nhận Event từ bước 6 để gửi email hóa đơn.</div>
          </div>
        </li>
      </ol>
    </section>

    <section class="security-overview-section" id="an-toan-thong-tin" aria-label="An toàn thông tin và phòng thủ OWASP trong Laravel">
      <div class="part-header">
        <h2>7. An toàn thông tin (OWASP): Các kiểu tấn công hay gặp và cách Laravel phòng thủ</h2>
        <p class="part-desc">Khi Vibe-Code với AI, tính năng chạy được mới chỉ là một nửa công việc; nửa quan trọng hơn là <strong>không để lộ dữ liệu hay bị chiếm quyền</strong>. Dưới đây là 8 nhóm lỗ hổng an toàn thông tin phổ biến nhất và đúng cơ chế Laravel sinh ra để chặn đứng từng loại.</p>
      </div>
      <div class="table-wrap">
        <table class="md-table compare-table security-table">
          <thead>
            <tr>
              <th style="width:20%;">Nguy cơ (OWASP)</th>
              <th style="width:36%;">Thiết kế lỏ dễ bị hack</th>
              <th style="width:44%;">Cách Laravel phòng thủ chuẩn doanh nghiệp</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>SQL Injection</strong></td>
              <td>Nối chuỗi biến người dùng thẳng vào <code>DB::raw()</code> hoặc SQL thuần khiến kẻ tấn công đăng nhập không cần mật khẩu hoặc xóa bảng.</td>
              <td>Dùng <strong>Eloquent ORM</strong> / Query Builder (tự dùng PDO Prepared Statements). Nếu buộc viết SQL thô, luôn truyền mảng tham số <code>whereRaw('price &gt; ?', [$min])</code>.</td>
            </tr>
            <tr>
              <td><strong>IDOR (Xem/sửa trộm dữ liệu)</strong></td>
              <td>Chỉ kiểm tra đã đăng nhập (<code>auth:sanctum</code>) mà quên kiểm tra chủ sở hữu, để khách A đổi ID trên URL xem trộm đơn của khách B.</td>
              <td>Bắt buộc tạo <strong>Policy</strong> (<code>Gate::authorize('view', $order)</code>) cho mọi route có tham số bản ghi, kết hợp dùng <strong>UUID/ULID</strong> thay vì ID tự tăng trên URL.</td>
            </tr>
            <tr>
              <td><strong>Mass Assignment</strong></td>
              <td>Lưu thẳng <code>Order::create($request-&gt;all())</code> hoặc để <code>$guarded = []</code>, để kẻ xấu tự gửi <code>"role": "admin"</code> hoặc <code>"status": "paid"</code>.</td>
              <td>Khai báo danh sách trắng <code>$fillable</code> trên Model và chỉ nhận mảng sạch từ <strong>FormRequest</strong> (<code>$request-&gt;validated()</code>).</td>
            </tr>
            <tr>
              <td><strong>XSS và CSRF</strong></td>
              <td>In dữ liệu người dùng bằng <code>{!! $bio !!}</code> làm chạy mã JavaScript đánh cắp phiên, hoặc tắt kiểm tra CSRF cho route dùng cookie.</td>
              <td>Luôn dùng <code>{{ $bio }}</code> (tự escape HTML chống XSS), giữ nguyên <code>@csrf</code> và cookie cờ <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code>.</td>
            </tr>
            <tr>
              <td><strong>Brute-Force và Mật khẩu</strong></td>
              <td>Lưu mật khẩu dạng thô hoặc <code>md5()</code>, không giới hạn số lần nhập sai ở API đăng nhập/OTP, cấp token vĩnh viễn không hết hạn.</td>
              <td>Băm mật khẩu bằng <code>Hash::make()</code> (Bcrypt/Argon2id), gắn <code>throttle:5,1</code> cho login/OTP và đặt thời hạn hết hiệu lực (<code>expiration</code>) cho Sanctum Token.</td>
            </tr>
            <tr>
              <td><strong>Upload file mã độc (RCE)</strong></td>
              <td>Lưu file khách tải lên thẳng vào thư mục <code>public/</code> giữ nguyên tên gốc khiến hacker tải lên <code>shell.php</code> rồi chạy thẳng trên server.</td>
              <td>Kiểm tra chặt <code>mimes</code> + <code>max</code> trong FormRequest, lưu vào <strong>private disk</strong> (<code>Storage::disk('local')</code> / S3) bằng tên hash ngẫu nhiên và kiểm Policy trước khi tải về.</td>
            </tr>
            <tr>
              <td><strong>Giả mạo Webhook thanh toán</strong></td>
              <td>Mở API nhận callback từ VNPay/Stripe mà tin luôn JSON gửi lên, để người ngoài tự gọi Postman báo "đã thanh toán" lấy hàng 0 đồng.</td>
              <td>Bắt buộc đối chiếu chữ ký mật mã HMAC bằng <code>hash_equals()</code> (chống timing attack), kiểm tra timestamp và khóa chống xử lý trùng (Idempotency).</td>
            </tr>
            <tr>
              <td><strong>Rò rỉ bí mật, CORS và gói cũ</strong></td>
              <td>Commit file <code>.env</code> lên Git, bật <code>APP_DEBUG=true</code> trên server, mở <code>CORS *</code> kèm credentials, ghi mật khẩu/CCCD vào log hoặc cài gói có CVE.</td>
              <td>Đặt <code>APP_DEBUG=false</code>, chỉ gọi <code>env()</code> trong <code>config/</code>, mã hóa cột nhạy cảm bằng cast <code>encrypted</code>, khóa tên miền trong <code>config/cors.php</code> và chạy <code>composer audit</code> trước khi deploy.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="setup-notes">
        <p><strong>Đào sâu thực hành:</strong> Xem chi tiết code mẫu bảo mật tại <a href="./lessons/bai-07-caching-logging-error-handling-security.html">Bài 7 (Vận hành và Bảo mật OWASP)</a> và rà soát từng tính năng AI sinh ra bằng <a href="./docs/checklist-soi-code-ai.html">Checklist Soi Code AI (Nhóm B: Bảo mật)</a>.</p>
      </div>
    </section>

    <section class="story-prologue" id="cau-chuyen-minishop" aria-label="Câu chuyện mở đầu dự án MiniShop">
      <h2>8. Bắt đầu hành trình 8 bài học: 7 ngày Vibe-Code dự án MiniShop</h2>
      <div class="prologue-grid">
        <div class="prologue-narrative">
          <p>Đã có nền tảng cài đặt, lệnh Terminal và bản đồ móc nối ở trên, giờ bạn đã sẵn sàng đi sâu vào thực chiến. Hãy tưởng tượng bạn dùng AI dựng một backend đặt hàng tên là <strong>MiniShop</strong> (xem hàng, đặt đơn, thanh toán VNPay, gửi email xác nhận). Ngày đầu tiên API chạy vèo vèo trên máy trong 15 phút.</p>
          <p>Đến ngày thứ 5, khi mở bán Flash Sale thật, mọi thứ bắt đầu vỡ dây chuyền. Không phải vì AI kém, mà vì chưa có kỷ luật 4 tầng N-Layer để chỉ đạo AI đặt đúng thứ vào đúng chỗ.</p>
        </div>
        <ul class="prologue-incidents">
          <li><strong>Đặt hàng xoay 5 giây:</strong> Server đợi gửi xong email và gọi kho ERP mới chịu phản hồi cho khách.</li>
          <li><strong>Tồn kho tụt xuống -1:</strong> Hai người bấm mua chiếc tai nghe cuối cùng ở cùng mili-giây đều đặt thành công.</li>
          <li><strong>Mua hàng giá 0 đồng:</strong> Khách mở F12 nhét thêm <code>"status": "paid"</code> vào JSON và vượt qua Controller.</li>
          <li><strong>Sửa 1 chỗ gãy 3 chỗ:</strong> Nhờ AI thêm mã giảm giá thì chức năng hủy đơn cũ hỏng, đẩy lên server thì <code>env()</code> biến thành <code>null</code>.</li>
        </ul>
      </div>
      <p class="prologue-bridge">8 bài học bên dưới đi lại đúng 8 sự cố của MiniShop. Mỗi bài bắt đầu bằng tình huống khiến bạn phải đặt câu hỏi "tại sao lại vỡ ở đây?", rồi mở ra đúng cơ chế Laravel gỡ tận gốc.</p>
    </section>

    <div id="lo-trinh-8-bai">
      ${partsGridHtml}
    </div>

    <section class="part-section" id="bo-cong-cu-vibe-code">
      <div class="part-header">
        <h2>Tài liệu tra cứu và bộ luật AI</h2>
        <p class="part-desc">Mở song song khi làm dự án để gọi đúng từ khóa Laravel và kiểm tra chất lượng code AI sinh ra.</p>
      </div>
      <div class="cards-grid three-col">${docsCardsHtml}</div>
    </section>
  `;

  const laravelHubPage = buildPageShell({
    title: 'Laravel N-Layer và luồng hệ thống',
    rootPrefix: './',
    activeId: 'laravel-home',
    book: 'laravel',
    toc: [],
    contentHtml: homeHtml,
    wide: true,
  });
  fs.writeFileSync(path.join(DIST_DIR, 'laravel.html'), laravelHubPage, 'utf8');

  // 3b. Build TECH DEV Portal Home (index.html — Elevated Feature Card + Architectural Blueprint Visual)
  const portalHtml = `
    <header class="portal-header">
      <h1>Tech Dev</h1>
      <p>Tài liệu kiến trúc phần mềm và luồng hệ thống theo từng chuyên đề. Chọn môn bên dưới để bắt đầu học.</p>
    </header>

    <section class="subject-list" aria-label="Danh sách môn học">
      <article class="subject-feature-card">
        <div class="subject-feature-body">
          <div>
            <h2>Laravel</h2>
            <p class="subject-feature-desc">
              Học trọn vòng đời Request và kiến trúc 4 tầng N-Layer qua câu chuyện gỡ 8 sự cố thực tế của dự án MiniShop theo tài liệu gốc <code>laravel.com/docs</code>.
            </p>
            <div class="subject-item-progress">
              <div class="progress-track"><div class="progress-fill" data-book-progress-fill="laravel"></div></div>
              <span data-book-progress-text="laravel">0/8 bài (0%)</span>
            </div>
          </div>
          <div class="subject-feature-actions">
            <a class="btn btn-primary" href="./laravel.html">Vào học Laravel →</a>
            <a class="inline-nav-link" href="./docs/tu-dien.html">Từ điển thuật ngữ</a>
            <a class="inline-nav-link" href="./docs/template-ai-rules-n-layer.html">AGENTS.md</a>
          </div>
        </div>

        <a class="subject-feature-visual" href="./laravel.html" aria-label="Mở chuyên đề Laravel">
          <svg viewBox="0 0 340 248" width="340" height="248" role="img" aria-label="Minh họa kiến trúc 4 tầng N-Layer Laravel">
            <defs>
              <pattern id="portalGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.08)" stroke-width="1"/>
              </pattern>
            </defs>
            <rect width="340" height="248" rx="8" fill="#070b12"/>
            <rect width="340" height="248" rx="8" fill="url(#portalGrid)"/>

            <!-- Vertical flow spine -->
            <line x1="50" y1="42" x2="50" y2="206" stroke="#334155" stroke-width="2" stroke-dasharray="4,4"/>

            <!-- Layer 1 -->
            <circle cx="50" cy="42" r="5" fill="#38bdf8"/>
            <rect x="70" y="20" width="246" height="44" rx="8" fill="#101c30" stroke="#38bdf8" stroke-width="1.4"/>
            <text x="84" y="39" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Tầng 1: Entry và Guard</text>
            <text x="84" y="55" fill="#7dd3fc" font-size="10.5" font-family="JetBrains Mono, monospace">Route · Middleware · FormRequest</text>

            <!-- Layer 2 -->
            <circle cx="50" cy="96" r="5" fill="#a78bfa"/>
            <rect x="70" y="74" width="246" height="44" rx="8" fill="#181430" stroke="#a78bfa" stroke-width="1.4"/>
            <text x="84" y="93" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Tầng 2: Presentation</text>
            <text x="84" y="109" fill="#c4b5fd" font-size="10.5" font-family="JetBrains Mono, monospace">Thin Controller · API Resource</text>

            <!-- Layer 3 -->
            <circle cx="50" cy="150" r="5" fill="#f04438"/>
            <rect x="70" y="128" width="246" height="44" rx="8" fill="#291118" stroke="#f04438" stroke-width="1.6"/>
            <text x="84" y="147" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Tầng 3: Business Logic</text>
            <text x="84" y="163" fill="#fda4af" font-size="10.5" font-family="JetBrains Mono, monospace">Action / Service · Policy · Queue</text>

            <!-- Layer 4 -->
            <circle cx="50" cy="204" r="5" fill="#34d399"/>
            <rect x="70" y="182" width="246" height="44" rx="8" fill="#09231c" stroke="#34d399" stroke-width="1.4"/>
            <text x="84" y="201" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Tầng 4: Data Access</text>
            <text x="84" y="217" fill="#6ee7b7" font-size="10.5" font-family="JetBrains Mono, monospace">Eloquent with() · Transaction</text>
          </svg>
        </a>
      </article>
    </section>

    <div class="portal-quiet-footer">
      <span>Hỗ trợ cài ứng dụng học offline trên cả Desktop và Mobile.</span>
      <div class="portal-quiet-links">
        <button type="button" style="display:none;" data-pwa-install="portal">Cài ứng dụng Tech Dev</button>
        <a href="./downloads/Tech-Dev-Academy-Offline.zip" download="Tech-Dev-Academy-Offline.zip" data-offline-download>Tải bản Offline (.zip)</a>
      </div>
    </div>
  `;

  const indexPage = buildPageShell({
    title: 'Chọn môn học',
    description: 'Tech Dev: cổng tài liệu kiến trúc phần mềm và luồng hệ thống theo từng chuyên đề.',
    rootPrefix: './',
    activeId: 'portal',
    book: 'portal',
    toc: [],
    contentHtml: portalHtml,
    wide: false,
  });
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexPage, 'utf8');

  // 4. Write search index (JSON + JS for 100% file:// compatibility)
  searchIndex.push(
    {
      title: 'Laravel là gì và hơn PHP thuần ở điểm nào?',
      category: 'Tổng quan Laravel',
      url: 'laravel.html#laravel-la-gi',
      text: 'So sánh PHP thuần và Laravel: Routing, Middleware, FormRequest, Eloquent ORM, Migrations, Queues, Feature Tests và Convention over Configuration cho Vibe-Code AI.',
    },
    {
      title: 'Cài đặt môi trường và khởi tạo dự án Laravel đầu tiên',
      category: 'Tổng quan Laravel',
      url: 'laravel.html#cai-dat-laravel',
      text: 'Hướng dẫn cài đặt Laravel Herd, PHP 8.2+, Composer, laravel new minishop, php artisan install:api, php artisan migrate, php artisan serve, .env và database.sqlite.',
    },
    {
      title: 'Ý nghĩa các lệnh Terminal cơ bản (Artisan và Composer)',
      category: 'Tổng quan Laravel',
      url: 'laravel.html#terminal-co-ban',
      text: 'Tra cứu lệnh terminal Laravel: php artisan serve, composer run dev, install:api, route:list, tinker, make:request, make:controller, make:resource, make:policy, make:job, make:model -m, migrate, queue:work, test, optimize:clear.',
    },
    {
      title: '7 mắt xích móc nối các thành phần Laravel khi chạy thật',
      category: 'Tổng quan Laravel',
      url: 'laravel.html#moc-noi-7-mat-xich',
      text: 'Luồng móc nối 7 bước POST /api/v1/orders từ routes/api.php qua Middleware, FormRequest, Thin Controller + Service Container, Policy, Action/Model đến OrderResource.',
    },
    {
      title: 'An toàn thông tin (OWASP) và cách Laravel phòng thủ',
      category: 'Tổng quan Laravel',
      url: 'laravel.html#an-toan-thong-tin',
      text: 'Phòng thủ an toàn thông tin trong Laravel: SQL Injection, IDOR Policy UUID, Mass Assignment fillable validated, XSS CSRF, Hash Bcrypt Argon2id, Rate Limit Brute-Force, Upload file private Storage, Webhook HMAC hash_equals, CORS, encrypted cast, PII log và composer audit.',
    }
  );

  // 4. Write Search Index JSON & JS
  const searchJson = JSON.stringify(searchIndex);
  fs.writeFileSync(path.join(DIST_DIR, 'search-index.json'), searchJson, 'utf8');
  fs.writeFileSync(
    path.join(DIST_DIR, 'static', 'search-index.js'),
    `window.LARAVEL_ACADEMY_SEARCH_INDEX = ${searchJson};\n`,
    'utf8'
  );

  // 5. Generate Crisp PNG & SVG PWA Icons (Desktop + Android + iOS)
  const appIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff2d20"/>
      <stop offset="100%" stop-color="#e11d48"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="#0d111d"/>
  <path d="M28 80 L64 100 L100 80" fill="none" stroke="#38bdf8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M28 65 L64 85 L100 65" fill="none" stroke="#fb7185" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <polygon points="64,26 102,46 64,66 26,46" fill="url(#lg)"/>
  <path d="M56 39 L47 46 L56 53 M72 39 L81 46 L72 53" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
  fs.writeFileSync(path.join(DIST_DIR, 'assets', 'app-icon.svg'), appIconSvg, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'assets', 'apple-touch-icon.png'), generateAppIconPng(180, { maskable: true }));
  fs.writeFileSync(path.join(DIST_DIR, 'assets', 'icon-192.png'), generateAppIconPng(192, { maskable: false }));
  fs.writeFileSync(path.join(DIST_DIR, 'assets', 'icon-512.png'), generateAppIconPng(512, { maskable: false }));
  fs.writeFileSync(path.join(DIST_DIR, 'assets', 'icon-maskable-512.png'), generateAppIconPng(512, { maskable: true }));

  // 6. Enterprise Web App Manifest (Installable on Desktop Chrome/Edge & Mobile Android/iOS)
  const manifest = {
    id: './',
    name: 'Tech Dev: Software Architecture Academy',
    short_name: 'Tech Dev',
    description: 'Cổng tài liệu kiến trúc phần mềm và luồng hệ thống chuẩn doanh nghiệp, hỗ trợ cài ứng dụng học offline trên Desktop và Mobile.',
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
    orientation: 'any',
    background_color: '#f6f6f3',
    theme_color: '#f6f6f3',
    categories: ['education', 'developer', 'productivity'],
    icons: [
      {
        src: './assets/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: './assets/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: './assets/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Laravel Architecture',
        short_name: 'Laravel',
        url: './laravel.html',
        icons: [{ src: './assets/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Template Luật AI AGENTS.md',
        short_name: 'AGENTS.md',
        url: './docs/template-ai-rules-n-layer.html',
        icons: [{ src: './assets/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Từ điển Thuật ngữ Laravel',
        short_name: 'Từ điển',
        url: './docs/tu-dien.html',
        icons: [{ src: './assets/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
  fs.writeFileSync(path.join(DIST_DIR, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

  // 7. Full Offline-Capable Service Worker (precaches ALL pages + SVGs + assets!)
  const precacheUrls = [
    './',
    './index.html',
    './laravel.html',
    './manifest.webmanifest',
    './static/styles.css',
    './static/app.js',
    './static/flow-labs.js',
    './static/overview-motion.js',
    './static/search-index.js',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/apple-touch-icon.png',
    ...enrichedLessons.map((l) => `./lessons/${l.outHtmlName}`),
    ...DOCS_META.map((d) => `./docs/${d.outSlug}`),
    ...(fs.existsSync(ASSETS_SRC)
      ? fs.readdirSync(ASSETS_SRC).filter((f) => f.endsWith('.svg')).map((f) => `./assets/${f}`)
      : []),
  ];

  const cacheVersion = `tech-dev-academy-${Date.now()}`;
  const swJs = `const CACHE_NAME = '${cacheVersion}';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.zip')) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sw.js'), swJs, 'utf8');

  // 8. Build Self-Contained Offline ZIP Bundle
  const zipFiles = collectFilesRecursive(DIST_DIR, DIST_DIR).filter(
    (rel) => !rel.startsWith('downloads/') && rel !== '.nojekyll' && rel !== 'sw.js'
  );
  const zipEntries = zipFiles.map((rel) => ({
    name: `Tech-Dev-Academy/${rel}`,
    data: fs.readFileSync(path.join(DIST_DIR, rel)),
  }));
  zipEntries.push({
    name: 'Tech-Dev-Academy/HUONG-DAN-MO-NHANH.txt',
    data: Buffer.from(
      [
        'TECH DEV ACADEMY — BAN HOC OFFLINE (LARAVEL N-LAYER & VIBE-CODE)',
        '=================================================================',
        '1. Giai nen thu muc Tech-Dev-Academy nay vao 1 cho co dinh.',
        '2. Nhap dup vao file "index.html" de mo cong TECH DEV bang Chrome / Edge / Safari.',
        '3. Chon mon "Laravel Architecture" de bat dau hoc 8 bai + 8 Flow Labs + 8 SVG.',
        '4. De keo icon thanh App PWA tren ca Desktop & Mobile:',
        '   - Mo URL GitHub Pages bang Chrome/Edge (Desktop/Android) hoac Safari (iPhone) -> bam "Cai App"!',
        '',
      ].join('\r\n'),
      'utf8'
    ),
  });

  const downloadsDir = path.join(DIST_DIR, 'downloads');
  fs.mkdirSync(downloadsDir, { recursive: true });
  const zipPath = path.join(downloadsDir, 'Tech-Dev-Academy-Offline.zip');
  const zipBuf = createZipBuffer(zipEntries);
  fs.writeFileSync(zipPath, zipBuf);

  // 9. Post-build Enterprise Integrity Verification
  const htmlFiles = [
    path.join(DIST_DIR, 'index.html'),
    path.join(DIST_DIR, 'laravel.html'),
    ...fs.readdirSync(path.join(DIST_DIR, 'lessons')).map((f) => path.join(DIST_DIR, 'lessons', f)),
    ...fs.readdirSync(path.join(DIST_DIR, 'docs')).map((f) => path.join(DIST_DIR, 'docs', f)),
  ];

  const brokenImgs = [];
  const brokenLinks = [];
  const remainingFileLinks = [];

  for (const hf of htmlFiles) {
    const content = fs.readFileSync(hf, 'utf8');
    if (content.includes('file:///')) {
      remainingFileLinks.push(path.relative(DIST_DIR, hf));
    }
    for (const m of content.matchAll(/<img[^>]+src="([^"]+)"/gi)) {
      const src = m[1];
      if (!src || /^https?:\/\//i.test(src) || src.startsWith('data:')) continue;
      const resolved = path.resolve(path.dirname(hf), src);
      if (!fs.existsSync(resolved)) {
        brokenImgs.push({ file: path.relative(DIST_DIR, hf), src });
      }
    }
    for (const m of content.matchAll(/<a[^>]+href="([^"]+)"/gi)) {
      const href = m[1];
      if (!href || href.startsWith('#') || /^https?:\/\//i.test(href) || href.startsWith('mailto:')) continue;
      const cleanHref = href.split('#')[0];
      if (!cleanHref) continue;
      const resolved = path.resolve(path.dirname(hf), cleanHref);
      if (!fs.existsSync(resolved)) {
        brokenLinks.push({ file: path.relative(DIST_DIR, hf), href });
      }
    }
  }

  // Verify PNG magic bytes on all generated PWA icons
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  for (const iconName of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
    const buf = fs.readFileSync(path.join(DIST_DIR, 'assets', iconName));
    if (!buf.subarray(0, 8).equals(pngSig)) {
      console.error(`❌ Invalid PNG signature in assets/${iconName}`);
      process.exit(1);
    }
  }

  const elapsed = Date.now() - startMs;
  const zipSizeKb = (zipBuf.length / 1024).toFixed(1);
  console.log(`✅ Built Tech Dev Academy (Portal + Laravel) into dist/ in ${elapsed}ms`);
  console.log(`   Pages: ${htmlFiles.length} HTML files (Tech Dev Portal + Laravel Hub + 8 Lessons + 3 Reference Docs)`);
  console.log(`   Assets: ${copiedSvgs} SVG diagrams (${animatedCount} animated flow) + 4 PNG PWA Icons`);
  console.log(`   Search Index: ${searchIndex.length} searchable sections`);
  console.log(`   Offline ZIP: dist/downloads/Tech-Dev-Academy-Offline.zip (${zipSizeKb} KB, ${zipEntries.length} files)`);

  if (remainingFileLinks.length > 0) {
    console.error('❌ Remaining file:/// links found in:', remainingFileLinks);
    process.exit(1);
  }
  if (brokenImgs.length > 0) {
    console.error('❌ Broken image references found:', brokenImgs);
    process.exit(1);
  }
  if (brokenLinks.length > 0) {
    console.error('❌ Broken internal links found:', brokenLinks);
    process.exit(1);
  }
  console.log('✅ Integrity check passed: 0 broken images, 0 broken internal links, 0 file:/// leaks, 4 valid PNG PWA icons.');
}

function collectFilesRecursive(dir, baseDir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full, baseDir));
    } else {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = entry.data;
    const compressed = zlib.deflateRawSync(raw, { level: 6 });
    const checksum = crc32(raw);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x5999, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5999, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDirSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

build();
