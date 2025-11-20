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

    const currentUserId = (session.user as any).id;

    // گرفتن کاربرانی که کانکت نکردیم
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
