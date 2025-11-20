# راهنمای آپلود پروژه به GitHub

## مرحله 1: ساخت ریپازیتوری در GitHub

1. به [GitHub](https://github.com) برو و لاگین کن
2. روی دکمه **+** بالای صفحه کلیک کن و **New repository** رو انتخاب کن
3. اطلاعات زیر رو وارد کن:
   - **Repository name**: `campus` (یا هر اسم دیگه‌ای)
   - **Description**: "Campus - شبکه اجتماعی دانشگاهی"
   - **Public** یا **Private** رو انتخاب کن
   - ⚠️ **هیچ چیزی رو تیک نزن** (نه README، نه .gitignore، نه License)
4. روی **Create repository** کلیک کن

## مرحله 2: اتصال به ریپازیتوری

بعد از ساخت ریپازیتوری، GitHub یه صفحه با دستورات نشون میده. دستورات زیر رو در ترمینال اجرا کن:

```bash
# اضافه کردن remote (آدرس ریپازیتوری خودت رو جایگزین کن)
git remote add origin https://github.com/USERNAME/campus.git

# یا اگر از SSH استفاده می‌کنی:
git remote add origin git@github.com:USERNAME/campus.git

# push کردن
git push -u origin main
```

**نکته:** `USERNAME` رو با username GitHub خودت جایگزین کن.

## مرحله 3: تأیید آپلود

بعد از push، به صفحه ریپازیتوری در GitHub برو. باید تمام فایل‌ها رو ببینی.

## اگر خطای Authentication گرفتی

### گزینه 1: استفاده از Personal Access Token

1. به [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens) برو
2. **Generate new token (classic)** رو بزن
3. یه نام بده و **repo** رو تیک بزن
4. توکن رو کپی کن (فقط یه بار نشون داده میشه!)
5. موقع push، به جای پسورد، توکن رو وارد کن

### گزینه 2: استفاده از SSH

```bash
# ساخت SSH key (اگر نداری)
ssh-keygen -t ed25519 -C "your_email@example.com"

# کپی کردن public key
cat ~/.ssh/id_ed25519.pub

# این key رو در GitHub Settings > SSH and GPG keys اضافه کن
```

بعد از اضافه کردن SSH key، از آدرس SSH استفاده کن:
```bash
git remote set-url origin git@github.com:USERNAME/campus.git
git push -u origin main
```

## مرحله 4: دیپلوی روی Vercel

بعد از push به GitHub:

1. به [Vercel](https://vercel.com) برو
2. **Add New Project** رو بزن
3. ریپازیتوری `campus` رو انتخاب کن
4. **Environment Variables** رو اضافه کن:
   ```
   DATABASE_URL=your_database_url
   NEXTAUTH_URL=https://your-domain.vercel.app
   NEXTAUTH_SECRET=your_secret_key
   ```
5. **Deploy** رو بزن

## نکات مهم

### فایل‌های حساس
فایل `.env` در `.gitignore` هست و push نمیشه. این خوبه چون اطلاعات حساس داره.

### بعد از هر تغییر
```bash
git add .
git commit -m "توضیح تغییرات"
git push
```

Vercel به صورت خودکار بعد از هر push، دوباره دیپلوی می‌کنه.

## مشکلات رایج

### خطا: "Repository not found"
- مطمئن شو ریپازیتوری رو ساختی
- آدرس remote رو چک کن: `git remote -v`
- دسترسی به ریپازیتوری رو چک کن

### خطا: "Permission denied"
- از Personal Access Token یا SSH استفاده کن
- مطمئن شو که دسترسی write داری

### خطا: "Updates were rejected"
```bash
# اگر ریپازیتوری GitHub خالی نیست:
git pull origin main --rebase
git push origin main
```

## کمک بیشتر

اگر مشکلی داشتی:
1. خطا رو کامل بخون
2. در Google جستجو کن
3. از ChatGPT کمک بگیر
4. در [GitHub Community](https://github.community) سوال بپرس
