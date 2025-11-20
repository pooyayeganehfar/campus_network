import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentUserId = (session.user as any).id;
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all');

    if (all === 'true') {
      // برگرداندن همه کاربران به جز خودمون
      const allUsers = await prisma.user.findMany({
        where: {
          id: { not: currentUserId },
        },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          avatar: true,
        },
        orderBy: {
          joinedAt: 'desc'
        }
      });
      return NextResponse.json(allUsers);
    }

    // گرفتن کاربرانی که کانکت نکردیم (برای صفحه search)
    const suggestions = await prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        // کاربرانی که کانکت نکردیم
        connectedBy: {
          none: {
            userId: currentUserId
          }
        }
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
      },
      take: 10,
      orderBy: {
        joinedAt: 'desc'
      }
    });

    return NextResponse.json(suggestions);
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return NextResponse.json(
      { error: "خطا در دریافت پیشنهادات" },
      { status: 500 }
    );
  }
}
