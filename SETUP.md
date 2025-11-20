# راهنمای راه‌اندازی Campus

## گزینه 1: استفاده از Prisma Postgres (رایگان و ساده)

```bash
pnpm dlx create-db
```

این دستور یک دیتابیس رایگان Prisma Postgres برای شما می‌سازد و DATABASE_URL را خودکار تنظیم می‌کند.

## گزینه 2: PostgreSQL محلی

### نصب PostgreSQL

**macOS:**
```bash
brew install postgresql@16
brew services start postgresql@16
```

**ایجاد دیتابیس:**
```bash
createdb campus
```

**تنظیم .env:**
```env
DATABASE_URL="postgresql://localhost:5432/campus"
```

## گزینه 3: استفاده از Docker

```bash
docker run --name campus-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=campus -p 5432:5432 -d postgres:16
```

**تنظیم .env:**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/campus"
```

## گزینه 4: Supabase (رایگان)

1. به [supabase.com](https://supabase.com) بروید
2. یک پروژه جدید بسازید
3. از بخش Settings > Database، Connection String را کپی کنید
4. در .env قرار دهید

## اجرای Migrations

بعد از تنظیم DATABASE_URL:

```bash
pnpm dlx prisma migrate dev --name init
```

## تنظیم Google OAuth

1. به [Google Cloud Console](https://console.cloud.google.com) بروید
2. یک پروژه جدید بسازید
3. از منوی سمت چپ: APIs & Services > Credentials
4. Create Credentials > OAuth 2.0 Client ID
5. Application type: Web application
6. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://yourdomain.com/api/auth/callback/google` (برای production)
7. Client ID و Secret را کپی کنید

## تنظیم .env

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="run: openssl rand -base64 32"

# Google OAuth
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

## اجرای پروژه

```bash
pnpm dev
```

برنامه روی http://localhost:3000 اجرا می‌شود.

## مشکلات رایج

### خطای Prisma Client
```bash
pnpm dlx prisma generate
```

### خطای Database Connection
- مطمئن شوید PostgreSQL در حال اجرا است
- DATABASE_URL را چک کنید
- دیتابیس campus ساخته شده باشد

### خطای Google OAuth
- Redirect URI را دقیق چک کنید
- Client ID و Secret را دوباره کپی کنید
- مطمئن شوید OAuth consent screen تنظیم شده
