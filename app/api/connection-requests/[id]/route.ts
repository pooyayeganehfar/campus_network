import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// قبول یا رد درخواست
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const { id: requestId } = await params;
    const body = await request.json();
    const { action } = body; // "accept" or "reject"

    if (!action || !["accept", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "action باید accept یا reject باشد" },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // پیدا کردن درخواست
    const connectionRequest = await prisma.connectionRequest.findUnique({
      where: { id: requestId },
    });

    if (!connectionRequest) {
      return NextResponse.json(
        { error: "درخواست یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی اینکه گیرنده درخواست باشه
    if (connectionRequest.receiverId !== userId) {
      return NextResponse.json(
        { error: "شما مجاز به پاسخ این درخواست نیستید" },
        { status: 403 }
      );
    }

    // بررسی وضعیت درخواست
    if (connectionRequest.status !== "pending") {
      return NextResponse.json(
        { error: "این درخواست قبلاً پاسخ داده شده" },
        { status: 400 }
      );
    }

    if (action === "accept") {
      // قبول درخواست - ایجاد ارتباط دوطرفه
      await prisma.$transaction([
        // آپدیت وضعیت درخواست
        prisma.connectionRequest.update({
          where: { id: requestId },
          data: { status: "accepted" },
        }),
        // ایجاد ارتباط از طرف فرستنده به گیرنده
        prisma.connection.create({
          data: {
            userId: connectionRequest.senderId,
            connectedId: connectionRequest.receiverId,
          },
        }),
        // ایجاد ارتباط از طرف گیرنده به فرستنده
        prisma.connection.create({
          data: {
            userId: connectionRequest.receiverId,
            connectedId: connectionRequest.senderId,
          },
        }),
      ]);

      return NextResponse.json({ 
        message: "درخواست قبول شد",
        status: "accepted" 
      });
    } else {
      // رد درخواست
      await prisma.connectionRequest.update({
        where: { id: requestId },
        data: { status: "rejected" },
      });

      return NextResponse.json({ 
        message: "درخواست رد شد",
        status: "rejected" 
      });
    }
  } catch (error) {
    console.error("Error updating connection request:", error);
    return NextResponse.json(
      { error: "خطا در پاسخ به درخواست" },
      { status: 500 }
    );
  }
}

// حذف درخواست
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const { id: requestId } = await params;
    const userId = (session.user as any).id;

    // پیدا کردن درخواست
    const connectionRequest = await prisma.connectionRequest.findUnique({
      where: { id: requestId },
    });

    if (!connectionRequest) {
      return NextResponse.json(
        { error: "درخواست یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی اینکه فرستنده یا گیرنده باشه
    if (connectionRequest.senderId !== userId && connectionRequest.receiverId !== userId) {
      return NextResponse.json(
        { error: "شما مجاز به حذف این درخواست نیستید" },
        { status: 403 }
      );
    }

    // حذف درخواست
    await prisma.connectionRequest.delete({
      where: { id: requestId },
    });

    return NextResponse.json({ message: "درخواست حذف شد" });
  } catch (error) {
    console.error("Error deleting connection request:", error);
    return NextResponse.json(
      { error: "خطا در حذف درخواست" },
      { status: 500 }
    );
  }
}
