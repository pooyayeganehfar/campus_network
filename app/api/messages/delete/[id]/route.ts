import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const { id: messageId } = await params;
    const userId = (session.user as any).id;

    // بررسی که پیام متعلق به کاربر فعلی باشه
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      return NextResponse.json({ error: "پیام یافت نشد" }, { status: 404 });
    }

    if (message.senderId !== userId) {
      return NextResponse.json({ error: "شما مجاز به حذف این پیام نیستید" }, { status: 403 });
    }

    // حذف پیام
    await prisma.message.delete({
      where: { id: messageId },
    });

    return NextResponse.json({ message: "پیام با موفقیت حذف شد" });
  } catch (error) {
    console.error("Error deleting message:", error);
    return NextResponse.json(
      { error: "خطا در حذف پیام" },
      { status: 500 }
    );
  }
}
