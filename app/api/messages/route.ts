import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// دریافت لیست مکالمات یا پیام‌های یک مکالمه خاص
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { searchParams } = new URL(request.url);
    const otherUserId = searchParams.get('userId');

    // اگر userId داده شده، پیام‌های بین دو کاربر رو برمیگردونه
    if (otherUserId) {
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: userId },
          ],
        },
        orderBy: {
          createdAt: 'asc',
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      // علامت‌گذاری پیام‌های خوانده نشده
      await prisma.message.updateMany({
        where: {
          senderId: otherUserId,
          receiverId: userId,
          read: false,
        },
        data: {
          read: true,
        },
      });

      return NextResponse.json(messages);
    }

    // دریافت آخرین پیام با هر کاربر
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // گروه‌بندی پیام‌ها بر اساس کاربر
    const conversations = new Map();
    
    messages.forEach((message: typeof messages[0]) => {
      const otherUser = message.senderId === userId ? message.receiver : message.sender;
      const key = otherUser.id;
      
      if (!conversations.has(key)) {
        conversations.set(key, {
          user: otherUser,
          lastMessage: message,
          unreadCount: 0,
        });
      }
      
      if (message.receiverId === userId && !message.read) {
        const conv = conversations.get(key);
        conv.unreadCount++;
      }
    });

    return NextResponse.json(Array.from(conversations.values()));
  } catch (error) {
    return NextResponse.json({ error: "خطا در دریافت پیام‌ها" }, { status: 500 });
  }
}

// ارسال پیام جدید
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const body = await request.json();
    const { content, receiverId } = body;

    if (!content || !receiverId) {
      return NextResponse.json({ error: "محتوا و گیرنده الزامی است" }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        content,
        senderId: (session.user as any).id,
        receiverId,
      },
      include: {
        sender: {
          select: {
            name: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json(message);
  } catch (error) {
    return NextResponse.json({ error: "خطا در ارسال پیام" }, { status: 500 });
  }
}
