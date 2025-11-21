import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const session = await getServerSession(authOptions);
    const currentUserId = (session?.user as any)?.id;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true,
        university: true,
        major: true,
        year: true,
        location: true,
        interests: true,
        joinedAt: true,
        _count: {
          select: {
            posts: true,
            likes: true,
            connections: true,
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: "کاربر یافت نشد" },
        { status: 404 }
      );
    }

    // بررسی وضعیت ارتباط
    let connectionStatus = null;
    if (currentUserId && currentUserId !== user.id) {
      // بررسی ارتباط موجود
      const existingConnection = await prisma.connection.findFirst({
        where: {
          OR: [
            { userId: currentUserId, connectedId: user.id },
            { userId: user.id, connectedId: currentUserId },
          ]
        }
      });

      if (existingConnection) {
        connectionStatus = 'connected';
      } else {
        // بررسی درخواست ارسالی
        const sentRequest = await prisma.connectionRequest.findFirst({
          where: {
            senderId: currentUserId,
            receiverId: user.id,
            status: 'pending'
          }
        });

        if (sentRequest) {
          connectionStatus = 'pending';
        } else {
          // بررسی درخواست دریافتی
          const receivedRequest = await prisma.connectionRequest.findFirst({
            where: {
              senderId: user.id,
              receiverId: currentUserId,
              status: 'pending'
            }
          });

          if (receivedRequest) {
            connectionStatus = 'received';
          } else {
            connectionStatus = 'none';
          }
        }
      }
    }

    return NextResponse.json({
      ...user,
      connectionStatus
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات کاربر" },
      { status: 500 }
    );
  }
}
