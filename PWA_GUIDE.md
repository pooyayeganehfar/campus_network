# راهنمای PWA همسو

## ویژگی‌های PWA پیاده‌سازی شده

### ✅ قابلیت‌های اصلی
- 📱 قابل نصب روی موبایل و دسکتاپ
- 🔄 Service Worker برای کار آفلاین
- 📲 دکمه نصب خودکار
- 🌐 نمایش وضعیت آنلاین/آفلاین
- 🎨 آیکون‌ها و Splash Screen
- 📍 Manifest کامل با پشتیبانی RTL
- 🔔 آماده برای Push Notification
- 🚀 Cache Strategy برای سرعت بالا

### 📱 نصب روی دستگاه‌های مختلف

#### Android (Chrome)
1. سایت رو باز کنید
2. منوی سه نقطه → "نصب اپلیکیشن"
3. یا از بنر نصب خودکار استفاده کنید

#### iOS (Safari)
1. سایت رو باز کنید
2. دکمه Share → "Add to Home Screen"
3. نام رو تایید کنید و Add بزنید

#### Desktop (Chrome/Edge)
1. سایت رو باز کنید
2. آیکون نصب در آدرس بار
3. یا از بنر نصب استفاده کنید

### 🔧 فایل‌های PWA

```
├── public/
│   ├── sw.js                 # Service Worker
│   ├── robots.txt            # SEO
│   ├── icon1.png             # آیکون اصلی
│   └── apple-icon.png        # آیکون iOS
├── app/
│   ├── manifest.json         # PWA Manifest
│   ├── sitemap.ts            # Sitemap
│   ├── layout.tsx            # Meta tags
│   └── offline/
│       └── page.tsx          # صفحه آفلاین
└── components/
    ├── pwa-installer.tsx     # نصب خودکار
    └── online-status.tsx     # وضعیت اتصال
```

### 🎯 استراتژی Cache

Service Worker از استراتژی **Cache First, Network Fallback** استفاده می‌کنه:
- فایل‌های استاتیک از cache لود میشن
- درخواست‌های جدید به cache اضافه میشن
- در صورت آفلاین بودن، از cache استفاده میشه

### 🔔 Push Notifications (آماده)

برای فعال‌سازی نوتیفیکیشن:
1. از کاربر اجازه بگیرید
2. توکن FCM دریافت کنید
3. به سرور ارسال کنید
4. از API پوش استفاده کنید

### 📊 تست PWA

برای تست کامل PWA:
1. Chrome DevTools → Lighthouse
2. گزینه Progressive Web App رو انتخاب کنید
3. Run audit

یا از این ابزارها استفاده کنید:
- https://www.pwabuilder.com/
- Chrome DevTools → Application → Manifest
- Chrome DevTools → Application → Service Workers

### 🚀 بهینه‌سازی‌های انجام شده

- ✅ Viewport برای موبایل
- ✅ Theme Color برای Dark/Light Mode
- ✅ Apple Touch Icon
- ✅ Maskable Icons
- ✅ Shortcuts (میانبرها)
- ✅ RTL Support
- ✅ Offline Page
- ✅ Install Prompt
- ✅ Online/Offline Detection

### 📝 نکات مهم

1. **HTTPS الزامیه** - PWA فقط روی HTTPS کار میکنه
2. **Service Worker** - باید از root سرو بشه
3. **Manifest** - باید accessible باشه
4. **Icons** - حداقل 192x192 و 512x512
5. **Start URL** - باید معتبر باشه

### 🔄 آپدیت Service Worker

برای آپدیت Service Worker:
1. نسخه CACHE_NAME رو تغییر بدید
2. فایل sw.js رو دیپلوی کنید
3. Service Worker خودکار آپدیت میشه

### 🎨 سفارشی‌سازی

برای تغییر ظاهر PWA:
- `app/manifest.json` → رنگ‌ها و نام
- `public/sw.js` → استراتژی cache
- `components/pwa-installer.tsx` → UI نصب
- `app/layout.tsx` → Meta tags

---

**نکته:** همه چیز آماده است! فقط کافیه سایت رو دیپلوی کنید و از PWA لذت ببرید 🚀
