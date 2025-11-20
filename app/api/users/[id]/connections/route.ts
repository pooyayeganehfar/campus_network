import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;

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

    return NextResponse.json(connections);
  } catch (error) {
    console.error("Error fetching user connections:", error);
    return NextResponse.json(
      { error: "خطا در دریافت ارتباطات" },
      { status: 500 }
    );
  }
}
