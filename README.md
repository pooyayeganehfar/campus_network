# Campus - شبکه اجتماعی دانشگاهی

شبکه اجتماعی مخصوص دانشجویان دانشگاه‌های ایران

## ویژگی‌ها

✅ **احراز هویت**
- ورود با Google
- مدیریت Session با NextAuth.js

✅ **پست‌ها و فید**
- ساخت پست با متن و تصویر
- لایک و کامنت
- فید شخصی‌سازی شده

✅ **پیام‌رسانی**
- چت خصوصی
- لیست مکالمات
- نمایش پیام‌های خوانده نشده

✅ **پروفایل**
- ویرایش اطلاعات شخصی
- نمایش آمار (ارتباطات، پست‌ها، لایک‌ها)
- علاقه‌مندی‌ها و بیوگرافی

✅ **ارتباطات**
- کانکت شدن با دانشجویان دیگر
- مشاهده لیست ارتباطات

## تکنولوژی‌ها

- **Frontend**: Next.js 16, React 19, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **Authentication**: NextAuth.js
- **Icons**: React Icons Sax
- **Font**: Vazir

## نصب و راه‌اندازی

### 1. نصب Dependencies

\`\`\`bash
pnpm install
\`\`\`

### 2. تنظیم Database

ابتدا یک دیتابیس PostgreSQL ایجاد کنید، سپس:

\`\`\`bash
# کپی کردن فایل env
cp .env.example .env

# ویرایش .env و اضافه کردن DATABASE_URL
\`\`\`

### 3. اجرای Migrations

\`\`\`bash
pnpm dlx prisma migrate dev --name init
pnpm dlx prisma generate
\`\`\`

### 4. تنظیم Google OAuth

1. به [Google Cloud Console](https://console.cloud.google.com) بروید
2. یک پروژه جدید بسازید
3. OAuth 2.0 Client ID ایجاد کنید
4. Authorized redirect URIs را اضافه کنید:
   - `http://localhost:3000/api/auth/callback/google`
5. Client ID و Secret را در `.env` قرار دهید

### 5. اجرای پروژه

\`\`\`bash
pnpm dev
\`\`\`

برنامه روی `http://localhost:3000` اجرا می‌شود.

## ساختار پروژه

\`\`\`
campus/
├── app/
│   ├── (app)/              # صفحات اصلی اپ
│   │   ├── search/         # فید و جستجو
│   │   ├── messages/       # پیام‌رسانی
│   │   └── profile/        # پروفایل
│   ├── (auth)/             # صفحات احراز هویت
│   │   └── login/
│   └── api/                # API Routes
│       ├── auth/
│       ├── posts/
│       ├── messages/
│       ├── users/
│       └── connections/
├── components/             # کامپوننت‌های قابل استفاده مجدد
├── lib/                    # توابع کمکی
│   ├── prisma.ts
│   └── auth.ts
├── prisma/
│   └── schema.prisma       # Database Schema
└── public/
    └── fonts/              # فونت‌های فارسی
\`\`\`

## API Endpoints

### Posts
- `GET /api/posts` - دریافت پست‌ها
- `POST /api/posts` - ساخت پست جدید
- `DELETE /api/posts/[id]` - حذف پست
- `POST /api/posts/[id]/like` - لایک/آنلایک
- `POST /api/posts/[id]/comments` - اضافه کردن کامنت

### Messages
- `GET /api/messages` - دریافت لیست مکالمات
- `POST /api/messages` - ارسال پیام جدید
- `GET /api/messages/[userId]` - دریافت پیام‌های یک مکالمه

### Users
- `GET /api/users/me` - دریافت اطلاعات کاربر جاری
- `PATCH /api/users/me` - بروزرسانی پروفایل
- `GET /api/users/[id]` - دریافت اطلاعات یک کاربر

### Connections
- `GET /api/connections` - دریافت لیست ارتباطات
- `POST /api/connections` - ایجاد ارتباط جدید

## متغیرهای محیطی

\`\`\`env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
\`\`\`

## توسعه

برای توسعه پروژه:

1. Fork کنید
2. یک branch جدید بسازید
3. تغییرات خود را commit کنید
4. Push کنید و Pull Request ایجاد کنید

## لایسنس

MIT
