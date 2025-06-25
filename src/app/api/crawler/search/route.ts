import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword');
  const source = searchParams.get('source') || 'ophim';

  if (!keyword) {
    return NextResponse.json({ error: "Thiếu từ khóa tìm kiếm" }, { status: 400 });
  }

  try {
    let results;
    
    if (source === 'ophim') {
      // Tìm kiếm từ nguồn ophim
      const response = await axios.get(`https://ophim1.com/tim-kiem?keyword=${encodeURIComponent(keyword)}`);
      results = response.data?.data?.items || [];
      
      // Format kết quả
      results = results.map((item: any) => ({
        id: item._id,
        name: item.name,
        origin_name: item.origin_name,
        slug: item.slug,
        year: item.year,
        thumb_url: item.thumb_url,
        poster_url: item.poster_url,
        category: item.category?.map((cat: any) => cat.name).join(', '),
      }));
    }
    // Có thể thêm các nguồn khác ở đây

    return NextResponse.json({
      success: true,
      keyword,
      source,
      results
    });
  } catch (error: any) {
    console.error('Search error:', error);
    return NextResponse.json({ 
      error: error.message || "Lỗi khi tìm kiếm phim" 
    }, { status: 500 });
  }
} 