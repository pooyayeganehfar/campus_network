import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    console.log('Feedback API called');
    
    const session = await getServerSession(authOptions);
    console.log('Session:', session?.user);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const body = await request.json();
    const { content } = body;
    console.log('Feedback content:', content);

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: "محتوای بازخورد الزامی است" },
        { status: 400 }
      );
    }

    const userId = (session.user as any).id;
    console.log('User ID:', userId);

    // ذخیره بازخورد در دیتابیس
    console.log('Creating feedback...');
    const feedback = await prisma.feedback.create({
      data: {
        content: content.trim(),
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
          }
        }
      }
    });

    console.log('Feedback created successfully:', feedback.id);

    return NextResponse.json({ 
      message: "بازخورد شما با موفقیت ثبت شد",
      feedback 
    });
  } catch (error) {
    console.error("Error creating feedback:", error);
    console.error("Error details:", JSON.stringify(error, null, 2));
    return NextResponse.json(
      { error: "خطا در ثبت بازخورد", details: (error as Error).message },
      { status: 500 }
    );
  }
}

// دریافت بازخورد‌ها (فقط برای ادمین)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    // در آینده می‌تونیم چک کنیم که کاربر ادمین هست یا نه
    // const isAdmin = (session.user as any).role === 'admin';
    // if (!isAdmin) {
    //   return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    // }

    const feedbacks = await prisma.feedback.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50,
    });

    return NextResponse.json(feedbacks);
  } catch (error) {
    console.error("Error fetching feedbacks:", error);
    return NextResponse.json(
      { error: "خطا در دریافت بازخوردها" },
      { status: 500 }
    );
  }
}
