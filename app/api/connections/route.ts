import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // گرفتن ارتباطات کاربر
    const connections = await prisma.connection.findMany({
      where: {
        userId,
      },
      include: {
        connected: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // اضافه کردن وضعیت آنلاین (فعلاً رندوم - بعداً با WebSocket پیاده میشه)
    const connectionsWithStatus = connections.map((conn: typeof connections[0]) => ({
      ...conn,
      connected: {
        ...conn.connected,
        isOnline: Math.random() > 0.5, // موقتی - بعداً با WebSocket
      }
    }));

    return NextResponse.json(connectionsWithStatus);
  } catch (error) {
    console.error("Error fetching connections:", error);
    return NextResponse.json(
      { error: "خطا در دریافت ارتباطات" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { connectedId } = body;

    if (!connectedId) {
      return NextResponse.json(
        { error: "connectedId الزامی است" },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // بررسی اینکه قبلاً ارتباط برقرار نشده باشه
    const existingConnection = await prisma.connection.findUnique({
      where: {
        userId_connectedId: {
          userId,
          connectedId,
        }
      }
    });

    if (existingConnection) {
      return NextResponse.json(
        { error: "قبلاً ارتباط برقرار شده" },
        { status: 400 }
      );
    }

    // ایجاد ارتباط
    const connection = await prisma.connection.create({
      data: {
        userId,
        connectedId,
      },
      include: {
        connected: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          }
        }
      }
    });

    return NextResponse.json(connection);
  } catch (error) {
    console.error("Error creating connection:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد ارتباط" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const connectedId = searchParams.get('connectedId');

    if (!connectedId) {
      return NextResponse.json(
        { error: "connectedId الزامی است" },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;

    // حذف ارتباط
    await prisma.connection.deleteMany({
      where: {
        userId,
        connectedId,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting connection:", error);
    return NextResponse.json(
      { error: "خطا در حذف ارتباط" },
      { status: 500 }
    );
  }
}
