import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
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
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "خطا در دریافت اطلاعات" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const body = await request.json();
    const { name, bio, university, major, year, location, interests } = body;

    const user = await prisma.user.update({
      where: { id: (session.user as any).id },
      data: {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(university !== undefined && { university }),
        ...(major !== undefined && { major }),
        ...(year !== undefined && { year }),
        ...(location !== undefined && { location }),
        ...(interests !== undefined && { interests }),
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: "خطا در بروزرسانی پروفایل" }, { status: 500 });
  }
}
