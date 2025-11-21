import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const LIARA_ENDPOINT = "https://storage.iran.liara.space";
const LIARA_BUCKET = "hamsue";
const LIARA_ACCESS_KEY = "nc8ti371p7aq7lak";
const LIARA_SECRET_KEY = "e03bc029-4c39-410d-aaf1-6acf65495f09";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: "فایلی انتخاب نشده" }, { status: 400 });
    }

    // بررسی نوع فایل
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "فقط فایل‌های تصویری مجاز هستند" },
        { status: 400 }
      );
    }

    // بررسی حجم فایل (حداکثر 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "حجم فایل نباید بیشتر از 5 مگابایت باشد" },
        { status: 400 }
      );
    }

    // ساخت نام یونیک
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    const extension = file.name.split('.').pop();
    const fileName = `avatars/${timestamp}-${randomString}.${extension}`;

    // تبدیل File به Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // آپلود به Liara با S3-compatible API
    const url = `${LIARA_ENDPOINT}/${LIARA_BUCKET}/${fileName}`;
    
    const uploadResponse = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
        'x-amz-acl': 'public-read',
        'Authorization': `AWS ${LIARA_ACCESS_KEY}:${LIARA_SECRET_KEY}`,
      },
      body: buffer,
    });

    if (!uploadResponse.ok) {
      console.error('Liara upload failed:', await uploadResponse.text());
      return NextResponse.json(
        { error: "خطا در آپلود به سرور" },
        { status: 500 }
      );
    }

    // URL عمومی فایل
    const fileUrl = `${LIARA_ENDPOINT}/${LIARA_BUCKET}/${fileName}`;

    return NextResponse.json({
      url: fileUrl,
      fileName,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "خطا در آپلود فایل" },
      { status: 500 }
    );
  }
}
