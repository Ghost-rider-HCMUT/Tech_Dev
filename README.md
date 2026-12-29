# Tech Dev — Software Architecture & Vibe-Code Academy (Static HTML + PWA)

Cổng học tập đa chuyên đề **Tech Dev** xây dựng theo concept & kiến trúc chuẩn doanh nghiệp của dự án `security_db`: vào trang chủ load cổng **TECH DEV** để chọn chuyên đề (hiện có **Laravel Architecture N-Layer** và sẵn sàng mở rộng nhiều chuyên đề công nghệ mới trong tương lai) — **0 dependency, 100% Static HTML + PWA Installable trên cả Desktop & Mobile + Offline ZIP**.

## Tính năng nổi bật
- **8 Bài học bám sát `laravel.com/docs`** theo 4 Phase (10 ngày): Lifecycle → Container/DI → Entry/Guard → N-Layer (Thin Controller/Action/Policy/Resource) → Data/N+1/Transaction → Async Queues/Events → Security/Cache/Logging → Artisan/Feature Tests/AGENTS.md.
- **8 Live Flow Labs tương tác** mô phỏng trực tiếp từng bước luồng Request, DI, Mass Assignment, N+1, Race Condition Lock, Async Queue, Cache-Aside và Vòng lặp Vibe-Code.
- **8 Sơ đồ Kiến trúc Vector SVG động** (có bật/tắt hiệu ứng dòng chảy gói tin + Lightbox phóng to toàn màn hình).
- **3 Sổ tay thực chiến:** Từ điển 55+ từ khóa lọc tức thì, Checklist 12 lỗi AI hay mắc (lưu trạng thái), và Template `AGENTS.md` copy-paste 1 chạm.
- **Chuẩn Doanh nghiệp & PWA (Desktop + Mobile):**
  - Tự sinh 4 bộ icon PNG chống răng cưa (`180x180` Apple Touch Icon, `192x192`, `512x512`, `512x512 maskable`) bằng pure Node.js.
  - Đầy đủ `manifest.webmanifest` (kèm App Shortcuts) + Service Worker `sw.js` precache toàn bộ bài học & SVG để học **100% offline**.
  - Nút **"📲 Cài App (Desktop & Mobile)"** tự động bắt `beforeinstallprompt` trên Chrome/Edge (Desktop & Android) và mở hướng dẫn trực quan cho Safari iOS / phát hiện trình duyệt trong Zalo/FB.
  - Đạt chuẩn Accessibility WCAG 2.1 AA (Skip link, `:focus-visible`, ARIA landmarks, `prefers-reduced-motion`, Mobile Bottom Study Bar, Dark/Light theme, `Ctrl+K` Search, Print stylesheet).

## Build & Chạy thử cục bộ

```powershell
# 1. Build toàn bộ static site + PWA + Offline ZIP vào thư mục dist/
node site-builder/build.mjs

# 2. Chạy local HTTP server để test PWA (Desktop & Mobile)
npx --yes serve dist -l 4173
# Hoặc mở trực tiếp dist/index.html (chạy offline 100% không cần server!)
```

## Deploy lên GitHub Pages (để kéo icon App về cả Desktop & Mobile)
Đã tích hợp sẵn workflow `.github/workflows/deploy-pages.yml`:
1. Push repo lên GitHub (`main` hoặc `master`).
2. Vào **Settings → Pages → Source: GitHub Actions**.
3. Sau khi deploy xong, mở URL GitHub Pages trên **Chrome/Edge (Desktop)** hoặc **Safari/Chrome (Mobile)** → bấm nút **📲 Cài App** để kéo icon ra màn hình chính!
