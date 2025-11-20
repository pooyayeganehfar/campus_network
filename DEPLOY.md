# راهنمای دیپلوی Campus روی Vercel

## پیش‌نیازها

1. اکانت Vercel
2. دیتابیس PostgreSQL (پیشنهاد: Neon, Supabase, یا Railway)
3. اکانت GitHub (اختیاری)

## مراحل دیپلوی

### 1. آماده‌سازی دیتابیس

اگر از Prisma Accelerate استفاده نمی‌کنید، یک دیتابیس PostgreSQL جدید بسازید:

**گزینه‌های پیشنهادی:**
- [Neon](https://neon.tech) - رایگان و سریع
- [Supabase](https://supabase.com) - رایگان با ویژگی‌های اضافی
- [Railway](https://railway.app) - رایگان برای شروع

### 2. تنظیم متغیرهای محیطی در Vercel

در پنل Vercel، بخش Settings > Environment Variables:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="https://your-domain.vercel.app"
NEXTAUTH_SECRET="your-secret-key-here"
```

**نکات مهم:**
- `DATABASE_URL`: رشته اتصال دیتابیس PostgreSQL
- `NEXTAUTH_URL`: آدرس دامنه Vercel شما
- `NEXTAUTH_SECRET`: یک رشته تصادفی امن (می‌توانید با `openssl rand -base64 32` بسازید)

### 3. دیپلوی از طریق Vercel CLI

```bash
# نصب Vercel CLI
npm i -g vercel

# لاگین
vercel login

# دیپلوی
vercel --prod
```

### 4. دیپلوی از طریق GitHub

1. پروژه را به GitHub پوش کنید
2. در Vercel، "Import Project" را انتخاب کنید
3. ریپوزیتوری GitHub را انتخاب کنید
4. متغیرهای محیطی را اضافه کنید
5. Deploy را بزنید

### 5. اجرای Migration دیتابیس

بعد از دیپلوی اول، باید migration‌ها را اجرا کنید:

```bash
# از طریق Vercel CLI
vercel env pull .env.production
pnpm prisma migrate deploy

# یا از طریق Prisma Studio
pnpm prisma studio
```

## نکات مهم

### امنیت
- حتماً `NEXTAUTH_SECRET` را تغییر دهید
- از دیتابیس production استفاده کنید
- متغیرهای محیطی را در `.env.local` نگه دارید (این فایل در git نیست)

### عملکرد
- Vercel به صورت خودکار CDN و کش را مدیریت می‌کند
- برای بهبود سرعت، از Prisma Accelerate استفاده کنید
- تصاویر را در Vercel Blob یا Cloudinary آپلود کنید

### مانیتورینگ
- لاگ‌ها را در Vercel Dashboard چک کنید
- از Vercel Analytics برای مانیتورینگ استفاده کنید

## مشکلات رایج

### خطای دیتابیس
اگر خطای اتصال به دیتابیس دارید:
1. `DATABASE_URL` را چک کنید
2. مطمئن شوید دیتابیس در دسترس است
3. Migration‌ها را اجرا کنید

### خطای NextAuth
اگر لاگین کار نمی‌کند:
1. `NEXTAUTH_URL` را چک کنید (باید دقیقاً آدرس سایت باشد)
2. `NEXTAUTH_SECRET` را تنظیم کنید
3. کوکی‌ها را پاک کنید و دوباره تست کنید

## لینک‌های مفید

- [مستندات Vercel](https://vercel.com/docs)
- [مستندات Next.js](https://nextjs.org/docs)
- [مستندات Prisma](https://www.prisma.io/docs)
- [مستندات NextAuth](https://next-auth.js.org)

## پشتیبانی

اگر مشکلی داشتید، لاگ‌های Vercel را چک کنید:
```bash
vercel logs
```
