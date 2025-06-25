import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập đầy đủ thông tin" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email đã được sử dụng" },
        { status: 409 }
      );
    }

    // Create new user (password is hashed via pre-save hook in User model)
    const user = await User.create({
      name,
      email,
      password,
      role: "user", // Default role
    });

    // Remove password from response
    const userObject = user.toObject();
    delete userObject.password;

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký thành công",
        user: userObject,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { success: false, message: "Đăng ký thất bại. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
} 