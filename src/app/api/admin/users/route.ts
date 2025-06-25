import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { authOptions } from "../../auth/[...nextauth]/route";

// Middleware to check admin authorization
async function checkAdminAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return { isAuthorized: false, error: "Chưa đăng nhập" };
  }
  
  if (session.user.role !== 'admin' && session.user.role !== 'superadmin') {
    return { isAuthorized: false, error: "Không có quyền truy cập" };
  }
  
  return { isAuthorized: true };
}

// Get all users (admin only)
export async function GET(_request: NextRequest) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const users = await User.find().select("-password");

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách người dùng" },
      { status: 500 }
    );
  }
}

// Create a new user (admin only)
export async function POST(req: NextRequest) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: 401 }
      );
    }

    const { name, email, password, role = "user" } = await req.json();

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

    // Validate role
    if (!['user', 'admin'].includes(role)) {
      return NextResponse.json(
        { success: false, message: "Vai trò không hợp lệ" },
        { status: 400 }
      );
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    // Remove password from response
    const userObject = user.toObject();
    delete userObject.password;

    return NextResponse.json(
      {
        success: true,
        message: "Tạo người dùng thành công",
        user: userObject,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tạo người dùng mới" },
      { status: 500 }
    );
  }
} 