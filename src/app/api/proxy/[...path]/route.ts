import { NextRequest, NextResponse } from 'next/server';
import { OPHIM_API_URL } from '@/lib/config';

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    // Lấy đường dẫn từ params
    const path = params.path.join('/');
    
    // Lấy tham số truy vấn
    const searchParams = request.nextUrl.searchParams;
    const url = searchParams.get('url');
    
    // Nếu có tham số url, sử dụng chế độ proxy web
    if (url) {
      console.log(`Đang proxy request đến URL: ${url}`);
      
      // Thêm headers để mô phỏng trình duyệt
      const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'vi,en-US;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Referer': new URL(url).origin,
        'sec-ch-ua': '"Chromium";v="96", "Google Chrome";v="96"',
        'sec-ch-ua-platform': '"Windows"',
        'Upgrade-Insecure-Requests': '1'
      };
      
      // Gửi request
      const response = await fetch(url, {
        method: 'GET',
        headers,
        redirect: 'follow',
        cache: 'no-cache'
      });
      
      // Nếu không thành công, trả về lỗi
      if (!response.ok) {
        return NextResponse.json({
          error: `Proxy request failed with status: ${response.status} ${response.statusText}`
        }, { status: response.status });
      }
      
      // Lấy content-type từ response
      const contentType = response.headers.get('Content-Type');
      
      // Trả về dữ liệu
      const data = await response.text();
      
      // Tạo response mới và thêm các headers cần thiết
      const newResponse = new NextResponse(data);
      
      // Thêm header Content-Type
      if (contentType) {
        newResponse.headers.set('Content-Type', contentType);
      }
      
      // Thêm CORS headers
      newResponse.headers.set('Access-Control-Allow-Origin', '*');
      newResponse.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      newResponse.headers.set('Access-Control-Allow-Headers', 'Content-Type');
      
      return newResponse;
    } 
    // Nếu không có tham số url, sử dụng chế độ proxy API ophim
    else {
      // Xây dựng URL API ophim
      const pathSegments = Array.isArray(params.path) ? params.path : [params.path];
      const apiPath = pathSegments.join('/');
      
      const apiSearchParams = request.nextUrl.searchParams.toString();
      
      const apiUrl = `${OPHIM_API_URL}/${apiPath}${apiSearchParams ? `?${apiSearchParams}` : ''}`;
      
      console.log('Proxying request to Ophim API:', apiUrl);
      
      const response = await fetch(apiUrl, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      return NextResponse.json(data);
    }
  } catch (error: any) {
    console.error('Proxy error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    // Lấy đường dẫn từ params
    const path = params.path.join('/');
    
    // Lấy tham số từ body
    const body = await request.json();
    const { url, method = 'GET', headers: customHeaders = {}, body: requestBody } = body;
    
    if (!url) {
      return NextResponse.json({ error: "Thiếu tham số URL" }, { status: 400 });
    }
    
    console.log(`Đang proxy ${method} request đến: ${url}`);
    
    // Thêm headers cơ bản
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'vi,en-US;q=0.9,en;q=0.8',
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
      'Referer': new URL(url).origin,
      ...customHeaders
    };
    
    // Gửi request
    const response = await fetch(url, {
      method,
      headers,
      body: requestBody ? JSON.stringify(requestBody) : undefined,
      redirect: 'follow',
      cache: 'no-cache'
    });
    
    // Nếu không thành công, trả về lỗi
    if (!response.ok) {
      return NextResponse.json({
        error: `Proxy request failed with status: ${response.status} ${response.statusText}`
      }, { status: response.status });
    }
    
    // Lấy content-type từ response
    const contentType = response.headers.get('Content-Type');
    
    let responseData;
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }
    
    return NextResponse.json({ success: true, data: responseData });
  } catch (error: any) {
    console.error('Proxy error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 