import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";

// Middleware to check admin authorization
async function checkAdminAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return { isAuthorized: false, error: "Chưa đăng nhập" };
  }
  
  if (session.user.role !== 'admin' && session.user.role !== 'superadmin') {
    return { isAuthorized: false, error: "Không có quyền truy cập" };
  }
  
  return { isAuthorized: true, session };
}

// Get a user by ID
export async function GET(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: 401 }
      );
    }

    const userId = context.params.id;

    await connectToDatabase();
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải thông tin người dùng" },
      { status: 500 }
    );
  }
}

// Update a user
export async function PUT(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: 401 }
      );
    }

    const userId = context.params.id;
    const { name, email, role, password } = await request.json();
    
    await connectToDatabase();
    
    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }

    // Check for superadmin modification
    if (user.role === 'superadmin' && auth.session?.user.role !== 'superadmin') {
      return NextResponse.json(
        { success: false, message: "Không thể sửa đổi tài khoản superadmin" },
        { status: 403 }
      );
    }

    // Update fields if provided
    if (name) user.name = name;
    if (email) user.email = email;
    if (role && ['user', 'admin'].includes(role)) user.role = role;
    if (password) user.password = password;
    
    await user.save();
    
    // Return updated user without password
    const updatedUser = await User.findById(userId).select("-password");
    
    return NextResponse.json({
      success: true,
      message: "Cập nhật người dùng thành công",
      user: updatedUser
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { success: false, message: "Không thể cập nhật người dùng" },
      { status: 500 }
    );
  }
}

// Delete a user
export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const auth = await checkAdminAuth();
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: 401 }
      );
    }

    const userId = context.params.id;
    
    await connectToDatabase();
    
    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Người dùng không tồn tại" },
        { status: 404 }
      );
    }
    
    // Prevent deletion of superadmin accounts
    if (user.role === 'superadmin') {
      return NextResponse.json(
        { success: false, message: "Không thể xóa tài khoản superadmin" },
        { status: 403 }
      );
    }
    
    await User.findByIdAndDelete(userId);
    
    return NextResponse.json({
      success: true,
      message: "Xóa người dùng thành công"
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { success: false, message: "Không thể xóa người dùng" },
      { status: 500 }
    );
  }
}