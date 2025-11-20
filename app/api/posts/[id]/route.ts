import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// حذف پست
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
    }

    const { id: postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json({ error: "پست یافت نشد" }, { status: 404 });
    }

    if (post.userId !== (session.user as any).id) {
      return NextResponse.json({ error: "شما مجاز به حذف این پست نیستید" }, { status: 403 });
    }

    await prisma.post.delete({
      where: { id: postId },
    });

    return NextResponse.json({ message: "پست حذف شد" });
  } catch (error) {
    return NextResponse.json({ error: "خطا در حذف پست" }, { status: 500 });
  }
}
