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

    // گرفتن آخرین پست‌ها (حداکثر 5 تا)
    const recentPosts = await prisma.post.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
      }
    });

    // گرفتن آخرین لایک‌ها (حداکثر 5 تا)
    const recentLikes = await prisma.like.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        post: {
          select: {
            content: true,
          }
        }
      }
    });

    // گرفتن آخرین کامنت‌ها (حداکثر 5 تا)
    const recentComments = await prisma.comment.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        post: {
          select: {
            content: true,
          }
        }
      }
    });

    // ترکیب و مرتب‌سازی فعالیت‌ها - فقط 5 تای آخر
    const activities = [
      ...recentPosts.map((post: typeof recentPosts[0]) => ({
        id: `post-${post.id}`,
        type: 'پست گذاشت',
        content: post.content.substring(0, 50) + (post.content.length > 50 ? '...' : ''),
        createdAt: post.createdAt,
      })),
      ...recentLikes.map((like: typeof recentLikes[0]) => ({
        id: `like-${like.id}`,
        type: 'لایک کرد',
        content: like.post.content.substring(0, 50) + (like.post.content.length > 50 ? '...' : ''),
        createdAt: like.createdAt,
      })),
      ...recentComments.map((comment: typeof recentComments[0]) => ({
        id: `comment-${comment.id}`,
        type: 'کامنت گذاشت',
        content: comment.content.substring(0, 50) + (comment.content.length > 50 ? '...' : ''),
        createdAt: comment.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    return NextResponse.json(activities);
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: "خطا در دریافت فعالیت‌ها" },
      { status: 500 }
    );
  }
}
