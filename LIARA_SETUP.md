# راهنمای راه‌اندازی Liara Object Storage

## مراحل راه‌اندازی

### 1. ساخت Bucket در Liara

1. به پنل Liara برو: https://console.liara.ir
2. از منوی سمت راست، گزینه "ذخیره‌سازی ابری" رو انتخاب کن
3. روی "ایجاد باکت" کلیک کن
4. نام bucket رو `hamsue` بذار
5. دسترسی عمومی (Public) رو فعال کن
6. روی "ایجاد" کلیک کن

### 2. دریافت Access Keys

Access Key و Secret Key که در کد استفاده شده:
- **Access Key**: `nc8ti371p7aq7lak`
- **Secret Key**: `e03bc029-4c39-410d-aaf1-6acf65495f09`

این کلیدها باید در پنل Liara در بخش "کلیدهای دسترسی" موجود باشن.

### 3. تنظیمات CORS (اختیاری)

اگه می‌خوای مستقیم از مرورگر آپلود کنی، باید CORS رو تنظیم کنی:

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

### 4. تست آپلود

1. به صفحه ویرایش پروفایل برو: `/profile/edit`
2. روی دکمه "انتخاب عکس" کلیک کن
3. یه عکس انتخاب کن (حداکثر 5MB)
4. عکس باید آپلود بشه و نمایش داده بشه

### 5. URL عکس‌ها

عکس‌های آپلود شده در این آدرس قرار می‌گیرن:
```
https://storage.iran.liara.space/hamsue/avatars/[filename]
```

## ساختار فایل‌ها

```
hamsue/
└── avatars/
    ├── 1700000000-abc123.jpg
    ├── 1700000001-def456.png
    └── ...
```

## نکات مهم

1. **حجم فایل**: حداکثر 5 مگابایت
2. **فرمت‌های مجاز**: JPG, JPEG, PNG, WEBP
3. **نام فایل**: به صورت خودکار یونیک میشه
4. **دسترسی**: فایل‌ها public هستن و همه می‌تونن ببینن
5. **امنیت**: فقط کاربران لاگین شده می‌تونن آپلود کنن

## عیب‌یابی

### خطا: "خطا در آپلود به سرور"
- مطمئن شو bucket ساخته شده
- Access Key و Secret Key رو چک کن
- CORS رو بررسی کن

### خطا: "403 Forbidden"
- دسترسی عمومی bucket رو فعال کن
- کلیدهای دسترسی رو بررسی کن

### عکس نمایش داده نمیشه
- URL رو در مرورگر باز کن و ببین آیا عکس وجود داره
- مطمئن شو bucket روی public تنظیم شده

## API Endpoint

```typescript
POST /api/upload
Content-Type: multipart/form-data

Body:
- file: File (image file)

Response:
{
  "url": "https://storage.iran.liara.space/hamsue/avatars/...",
  "fileName": "avatars/..."
}
```

## مثال استفاده

```typescript
const formData = new FormData();
formData.append('file', file);

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData,
});

const data = await response.json();
console.log('Uploaded URL:', data.url);
```

---

**نکته**: اگه می‌خوای از یه bucket دیگه استفاده کنی، فقط کافیه نام bucket رو در فایل `app/api/upload/route.ts` تغییر بدی.
