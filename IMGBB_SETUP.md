# راهنمای تنظیم ImgBB

## چرا ImgBB؟
- ✅ رایگان و نامحدود
- ✅ بدون نیاز به کارت اعتباری
- ✅ سرعت بالا
- ✅ CDN رایگان
- ✅ پشتیبانی از تمام فرمت‌های تصویری

## مراحل دریافت API Key

### 1. ثبت‌نام
1. برو به https://api.imgbb.com/
2. روی "Get API Key" کلیک کن
3. با ایمیل ثبت‌نام کن

### 2. دریافت API Key
1. بعد از لاگین، API Key رو میبینی
2. کپی کن

### 3. تنظیم در پروژه
فایل `.env` رو باز کن و این خط رو پیدا کن:
```env
IMGBB_API_KEY="YOUR_API_KEY_HERE"
```

API Key خودت رو جایگزین کن:
```env
IMGBB_API_KEY="abc123xyz456..."
```

### 4. ری‌استارت سرور
```bash
# اگه سرور داره اجرا میشه، متوقفش کن (Ctrl+C)
# دوباره اجرا کن:
pnpm dev
```

## محدودیت‌ها
- حداکثر حجم فایل: 32MB (ما 5MB تنظیم کردیم)
- تعداد آپلود: نامحدود
- فضای ذخیره‌سازی: نامحدود
- ترافیک: نامحدود

## تست
بعد از تنظیم، برو به:
1. صفحه ویرایش پروفایل
2. یه عکس انتخاب کن
3. اگه موفق بود، عکس آپلود میشه و URL اون تو دیتابیس ذخیره میشه

## مثال URL
بعد از آپلود، URL به این شکل میشه:
```
https://i.ibb.co/abc123/image.jpg
```

## نکات امنیتی
- ⚠️ API Key رو commit نکن (تو `.gitignore` هست)
- ⚠️ فقط تو `.env` بذار
- ⚠️ برای production، تو Vercel Environment Variables تنظیمش کن

## تنظیم در Vercel
1. برو به پنل Vercel
2. Settings → Environment Variables
3. اضافه کن:
   - Name: `IMGBB_API_KEY`
   - Value: API Key خودت
   - Environment: Production, Preview, Development
4. Redeploy کن

---

**همین!** حالا آپلود عکس کار میکنه 🎉
