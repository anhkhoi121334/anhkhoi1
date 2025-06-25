import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import mongoose from "mongoose";

// This endpoint should be called only once to initialize the first admin user
// In production, this should be secured or disabled after first use
export async function POST(req: NextRequest) {
  try {
    // Check if initialization key matches (for basic security)
    const { initKey } = await req.json();
    
    if (!initKey || initKey !== process.env.JWT_SECRET) {
      return NextResponse.json(
        { success: false, message: "Khóa khởi tạo không hợp lệ" },
        { status: 401 }
      );
    }

    try {
      // Test MongoDB connection
      await connectToDatabase();
      console.log("MongoDB connection successful");
    } catch (dbError) {
      console.error("MongoDB connection error:", dbError);
      return NextResponse.json(
        { success: false, message: "Không thể kết nối đến MongoDB. Vui lòng kiểm tra cấu hình kết nối." },
        { status: 500 }
      );
    }
    
    // Check if superadmin already exists
    try {
      const existingAdmin = await User.findOne({ role: "superadmin" });
      if (existingAdmin) {
        return NextResponse.json(
          { success: false, message: "Hệ thống đã được khởi tạo trước đó" },
          { status: 409 }
        );
      }
    } catch (findError) {
      console.error("Error checking for existing admin:", findError);
      if (findError instanceof mongoose.Error.MissingSchemaError) {
        console.log("User schema not found, will create it");
        // Continue with initialization
      } else {
        return NextResponse.json(
          { success: false, message: "Lỗi khi kiểm tra tài khoản admin hiện có" },
          { status: 500 }
        );
      }
    }

    // Create default admin accounts
    const adminAccounts = [
      {
        name: "Super Admin",
        email: "admin@myphim.com",
        password: "admin123",
        role: "superadmin"
      },
      {
        name: "Admin User",
        email: "manager@myphim.com",
        password: "manager123",
        role: "admin"
      },
      {
        name: "Test User",
        email: "user@myphim.com",
        password: "user123",
        role: "user"
      }
    ];

    try {
      const createdUsers = await User.create(adminAccounts);
      
      return NextResponse.json({
        success: true,
        message: "Khởi tạo hệ thống thành công",
        users: createdUsers.map(user => ({
          name: user.name,
          email: user.email,
          role: user.role
        }))
      });
    } catch (createError) {
      console.error("Error creating admin accounts:", createError);
      return NextResponse.json(
        { success: false, message: "Không thể tạo tài khoản admin: " + (createError as Error).message },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error initializing admin:", error);
    return NextResponse.json(
      { success: false, message: "Không thể khởi tạo tài khoản admin: " + (error as Error).message },
      { status: 500 }
    );
  }
} 