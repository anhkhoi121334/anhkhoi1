import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Movie from '@/models/Movie';

export async function GET(request: NextRequest) {
  try {
    // Kết nối đến database
    await connectToDatabase();

    // Lấy các tham số truy vấn
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type') || '';
    const category = searchParams.get('category') || '';
    const country = searchParams.get('country') || '';
    const year = searchParams.get('year') || '';
    const search = searchParams.get('search') || '';

    // Tính toán skip cho phân trang
    const skip = (page - 1) * limit;

    // Xây dựng query
    const query: any = {};

    // Thêm các điều kiện lọc
    if (type) {
      query.type = type;
    }

    if (category) {
      query['category.slug'] = category;
    }

    if (country) {
      query['country.slug'] = country;
    }

    if (year) {
      query.year = parseInt(year);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { origin_name: { $regex: search, $options: 'i' } }
      ];
    }

    // Đếm tổng số phim thỏa mãn điều kiện
    const totalItems = await Movie.countDocuments(query);
    const totalPages = Math.ceil(totalItems / limit);

    // Lấy danh sách phim
    const movies = await Movie.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    // Định dạng kết quả giống với API ophim để tương thích với frontend
    return NextResponse.json({
      status: true,
      data: {
        items: movies,
        params: {
          pagination: {
            totalItems,
            totalItemsPerPage: limit,
            currentPage: page,
            totalPages
          },
          type,
          category,
          country,
          year
        }
      }
    });
  } catch (error: any) {
    console.error('Error fetching movies:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500 }
    );
  }
} 