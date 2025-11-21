import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// دریافت درخواست‌های ارتباط
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'received', 'sent', or 'all'

    let whereClause: any = {
      status: "pending",
    };

    if (type === 'received') {
      whereClause.receiverId = userId;
    } else if (type === 'sent') {
      whereClause.senderId = userId;
    } else if (type === 'all') {
      whereClause.OR = [
        { senderId: userId },
        { receiverId: userId }
      ];
    } else {
      // پیش‌فرض: فقط درخواست‌های دریافتی
      whereClause.receiverId = userId;
    }

    const requests = await prisma.connectionRequest.findMany({
      where: whereClause,
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            major: true,
            university: true,
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            major: true,
            university: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error("Error fetching connection requests:", error);
    return NextResponse.json(
      { error: "خطا در دریافت درخواست‌ها" },
      { status: 500 }
    );
  }
}

// ارسال درخواست ارتباط
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const body = await request.json();
    const { receiverId } = body;

    if (!receiverId) {
      return NextResponse.json(
        { error: "receiverId الزامی است" },
        { status: 400 }
      );
    }

    const senderId = (session.user as any).id;

    // بررسی اینکه به خودش درخواست نده
    if (senderId === receiverId) {
      return NextResponse.json(
        { error: "نمی‌توانید به خودتان درخواست بدهید" },
        { status: 400 }
      );
    }

    // بررسی اینکه قبلاً ارتباط برقرار نشده باشه
    const existingConnection = await prisma.connection.findFirst({
      where: {
        OR: [
          { userId: senderId, connectedId: receiverId },
          { userId: receiverId, connectedId: senderId },
        ]
      }
    });

    if (existingConnection) {
      return NextResponse.json(
        { error: "قبلاً ارتباط برقرار شده" },
        { status: 400 }
      );
    }

    // بررسی اینکه قبلاً درخواست pending نداده باشه
    const existingPendingRequest = await prisma.connectionRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId, status: "pending" },
          { senderId: receiverId, receiverId: senderId, status: "pending" },
        ]
      }
    });

    if (existingPendingRequest) {
      return NextResponse.json(
        { error: "قبلاً درخواست ارسال شده" },
        { status: 400 }
      );
    }

    // حذف درخواست‌های قدیمی rejected یا accepted
    await prisma.connectionRequest.deleteMany({
      where: {
        OR: [
          { senderId, receiverId, status: { in: ["rejected", "accepted"] } },
          { senderId: receiverId, receiverId: senderId, status: { in: ["rejected", "accepted"] } },
        ]
      }
    });

    // ایجاد درخواست جدید
    const connectionRequest = await prisma.connectionRequest.create({
      data: {
        senderId,
        receiverId,
      },
      include: {
        receiver: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          }
        }
      }
    });

    return NextResponse.json(connectionRequest);
  } catch (error) {
    console.error("Error creating connection request:", error);
    return NextResponse.json(
      { error: "خطا در ارسال درخواست" },
      { status: 500 }
    );
  }
}
