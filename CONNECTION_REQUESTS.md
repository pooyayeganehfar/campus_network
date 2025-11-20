# سیستم درخواست ارتباط 🤝

## نحوه کار

### 1. ارسال درخواست
- کاربر A به پروفایل کاربر B می‌رود
- روی دکمه "درخواست ارتباط" کلیک می‌کند
- درخواست برای کاربر B ارسال می‌شود

### 2. مشاهده درخواست‌ها
- کاربر B به صفحه پروفایل خود می‌رود
- آیکون درخواست‌ها (👥) با badge تعداد درخواست‌ها نمایش داده می‌شود
- با کلیک روی آیکون، لیست درخواست‌ها نمایش داده می‌شود

### 3. پاسخ به درخواست

#### قبول درخواست ✅
- کاربر B روی دکمه "قبول" کلیک می‌کند
- ارتباط دوطرفه ایجاد می‌شود
- هر دو کاربر در لیست ارتباطات همدیگر قرار می‌گیرند

#### رد درخواست ❌
- کاربر B روی دکمه "رد" کلیک می‌کند
- درخواست حذف می‌شود
- هیچ ارتباطی ایجاد نمی‌شود

## ساختار دیتابیس

### ConnectionRequest Model
```prisma
model ConnectionRequest {
  id          String   @id @default(cuid())
  senderId    String
  sender      User     @relation("SentRequests")
  receiverId  String
  receiver    User     @relation("ReceivedRequests")
  status      String   @default("pending") // pending, accepted, rejected
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### Connection Model (بدون تغییر)
```prisma
model Connection {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation("UserConnections")
  connectedId String
  connected   User     @relation("ConnectedUser")
  createdAt   DateTime @default(now())
}
```

## API Endpoints

### POST /api/connection-requests
ارسال درخواست ارتباط
```json
{
  "receiverId": "user_id"
}
```

### GET /api/connection-requests
دریافت درخواست‌های دریافتی (pending)

### PATCH /api/connection-requests/[id]
قبول یا رد درخواست
```json
{
  "action": "accept" // or "reject"
}
```

### DELETE /api/connection-requests/[id]
حذف درخواست

## صفحات

### /connection-requests
- نمایش لیست درخواست‌های دریافتی
- دکمه‌های قبول و رد
- اطلاعات فرستنده (نام، یوزرنیم، رشته، دانشگاه)

### /profile
- آیکون درخواست‌ها با badge تعداد
- دسترسی سریع به صفحه درخواست‌ها

### /user/[username]
- دکمه "درخواست ارتباط" به جای "ارتباط مستقیم"
- نمایش پیام موفقیت پس از ارسال

## ویژگی‌ها

✅ جلوگیری از ارسال درخواست تکراری
✅ جلوگیری از ارسال درخواست به خودش
✅ بررسی ارتباط قبلی
✅ ایجاد ارتباط دوطرفه پس از قبول
✅ حذف خودکار درخواست پس از رد
✅ نمایش تعداد درخواست‌ها با badge
✅ UI زیبا و کاربرپسند

## نکات مهم

1. **ارتباط دوطرفه**: وقتی درخواست قبول میشه، دو رکورد در جدول Connection ایجاد میشه (یکی از A به B و یکی از B به A)

2. **وضعیت درخواست**: 
   - `pending`: در انتظار پاسخ
   - `accepted`: قبول شده
   - `rejected`: رد شده

3. **امنیت**: تمام endpoint ها authentication دارن و بررسی می‌کنن که کاربر مجاز به انجام عملیات باشه

4. **Real-time**: فعلاً با SWR و polling کار می‌کنه، می‌تونه با WebSocket بهبود پیدا کنه

## مثال استفاده

```typescript
// ارسال درخواست
const response = await fetch('/api/connection-requests', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ receiverId: 'user_123' }),
});

// قبول درخواست
const response = await fetch('/api/connection-requests/req_123', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'accept' }),
});

// رد درخواست
const response = await fetch('/api/connection-requests/req_123', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'reject' }),
});
```

---

**تاریخ ایجاد**: الان
**وضعیت**: ✅ آماده استفاده
