import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Movie from '@/models/Movie';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    // Lấy slug từ params
    const { slug } = params;
    
    if (!slug) {
      return NextResponse.json(
        { status: false, message: 'Slug không hợp lệ' },
        { status: 400 }
      );
    }
    
    // Kết nối đến database
    await connectToDatabase();
    
    // Tìm phim theo slug
    const movie = await Movie.findOne({ slug });
    
    if (!movie) {
      return NextResponse.json(
        { status: false, message: 'Không tìm thấy phim' },
        { status: 404 }
      );
    }
    
    // Chuyển đổi dữ liệu để phù hợp với định dạng MovieDetail
    const movieDetail = {
      ...movie.toObject(),
      // Đảm bảo các trường cần thiết cho MovieDetail
      content: movie.content || '',
      actor: movie.actor || [],
      director: movie.director || [],
      episodes: movie.episodes || []
    };
    
    return NextResponse.json({
      status: true,
      data: movieDetail
    });
  } catch (error: any) {
    console.error('Error fetching movie details:', error);
    return NextResponse.json(
      { status: false, message: error.message || 'Lỗi khi lấy thông tin phim' },
      { status: 500 }
    );
  }
} 