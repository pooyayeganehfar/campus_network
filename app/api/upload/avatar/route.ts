import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3Client, BUCKET_NAME } from "@/lib/s3";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    console.log('Upload API called');
    
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    console.log('User authenticated:', (session.user as any).id);

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "فایلی انتخاب نشده" }, { status: 400 });
    }

    console.log('File received:', file.name, file.type, file.size);

    // بررسی نوع فایل
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "فقط فایل‌های تصویری مجاز هستند" }, { status: 400 });
    }

    // بررسی حجم فایل (حداکثر 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "حجم فایل نباید بیشتر از 5 مگابایت باشد" }, { status: 400 });
    }

    const userId = (session.user as any).id;
    const fileExtension = file.name.split(".").pop();
    const fileName = `avatars/${userId}-${Date.now()}.${fileExtension}`;

    console.log('Uploading to:', fileName);

    // تبدیل فایل به Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    console.log('Buffer created, size:', buffer.length);

    // آپلود به Liara Object Storage
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
      ACL: "public-read", // عمومی کردن فایل
    });

    console.log('Sending to S3...');
    await s3Client.send(command);
    console.log('Upload successful!');

    // URL عکس
    const avatarUrl = `${process.env.LIARA_ENDPOINT}/${BUCKET_NAME}/${fileName}`;
    console.log('Avatar URL:', avatarUrl);

    // آپدیت avatar در دیتابیس
    await prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarUrl },
    });

    console.log('Database updated');

    return NextResponse.json({
      message: "عکس پروفایل با موفقیت آپلود شد",
      avatarUrl,
    });
  } catch (error) {
    console.error("Error uploading avatar:", error);
    console.error("Error details:", JSON.stringify(error, null, 2));
    return NextResponse.json(
      { error: "خطا در آپلود عکس: " + (error as Error).message },
      { status: 500 }
    );
  }
}
