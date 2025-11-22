import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "فایلی انتخاب نشده" }, { status: 400 });
    }

    // بررسی نوع فایل
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "فقط فایل‌های تصویری مجاز هستند" }, { status: 400 });
    }

    // بررسی حجم فایل (حداکثر 5MB برای ImgBB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "حجم فایل نباید بیشتر از 5 مگابایت باشد" }, { status: 400 });
    }

    const userId = (session.user as any).id;

    // تبدیل به Base64 برای ImgBB
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');

    // آپلود به ImgBB
    const imgbbFormData = new FormData();
    imgbbFormData.append('image', base64);
    
    const imgbbResponse = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`,
      {
        method: 'POST',
        body: imgbbFormData,
      }
    );

    if (!imgbbResponse.ok) {
      throw new Error('خطا در آپلود به ImgBB');
    }

    const imgbbData = await imgbbResponse.json();
    const avatarUrl = imgbbData.data.url;

    // آپدیت avatar در دیتابیس
    await prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarUrl },
    });

    return NextResponse.json({
      message: "عکس پروفایل با موفقیت آپلود شد",
      avatarUrl,
    });
  } catch (error) {
    console.error("Error uploading avatar:", error);
    return NextResponse.json(
      { error: "خطا در آپلود عکس" },
      { status: 500 }
    );
  }
}
