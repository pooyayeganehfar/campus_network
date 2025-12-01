import { NextResponse } from "next/server";

// اطلاعات ادمین - در production باید از env استفاده کنی
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin@hamsue2024";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "نام کاربری یا رمز عبور اشتباه است" }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ error: "خطا در ورود" }, { status: 500 });
  }
}
