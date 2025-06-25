import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Movie from '@/models/Movie';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { crawlOphimList, crawlOphimDetail } from "../crawler-sources/ophim";
import * as cheerio from "cheerio";
import { crawlSingleMovie } from "../crawler-sources/single";
import { crawlPhimmoiManual as importedCrawlPhimmoiManual } from "../crawler-sources/phimmoi";

type SourceKey = "ophim"; // | "phimmoi" | ... nếu có thêm nguồn

const SOURCES: Record<SourceKey, { list: (page?: number) => Promise<any>; detail: (slug: string) => Promise<any> }> = {
  ophim: { list: crawlOphimList, detail: crawlOphimDetail },
  // phimmoi: { list: crawlPhimmoiList, detail: crawlPhimmoiDetail },
};

// Hàm crawl dữ liệu từ API ophim
async function crawlMovieList(page = 1) {
  const res = await axios.get(`https://ophim1.com/danh-sach/phim-moi-cap-nhat?page=${page}`);
  return res.data.items;
}

// Hàm lấy chi tiết phim từ API ophim
async function crawlMovieDetail(slug: string) {
  const res = await axios.get(`https://ophim1.com/phim/${slug}`);
  return res.data;
}

// Hàm tải và lưu hình ảnh
async function downloadImage(url: string, type: 'poster' | 'thumb' = 'poster') {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', type);
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  const response = await axios({ url, method: 'GET', responseType: 'arraybuffer' });
  let ext = path.extname(url).split('?')[0] || '.jpg';
  if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) ext = '.jpg';
  const fileName = `${uuidv4()}${ext}`;
  const filePath = path.join(uploadDir, fileName);
  fs.writeFileSync(filePath, response.data);
  return `/uploads/${type}/${fileName}`;
}

// Hàm xử lý và lưu dữ liệu phim vào database
async function upsertMovie(movieData: any) {
  await connectToDatabase();
  const existing = await Movie.findOne({ slug: movieData.slug });
  if (existing) {
    // So sánh các trường, chỉ update nếu có thay đổi
    const hasChange = Object.keys(movieData).some(key => String(movieData[key]) !== String(existing[key]));
    if (hasChange) {
      await Movie.updateOne({ slug: movieData.slug }, { $set: movieData });
      return 'updated';
    }
    return 'nochange';
  } else {
    await Movie.create(movieData);
    return 'created';
  }
}

// Hàm fetch nội dung trang web với khả năng retry và proxy
async function fetchWithFallback(url: string): Promise<string> {
  // Headers nâng cao để vượt qua bảo vệ anti-bot
  const advancedHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
    'Accept-Language': 'vi,en-US;q=0.9,en;q=0.8',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
    'sec-ch-ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1',
    'Connection': 'keep-alive',
    'Referer': 'https://www.google.com/'
  };
  
  try {
    // Thử truy cập trực tiếp
    const response = await axios.get(url, {
      headers: advancedHeaders,
      timeout: 10000
    });
    
    return response.data;
  } catch (error) {
    console.log(`Lỗi khi truy cập trực tiếp: ${url}`);
    
    // Thử sử dụng proxy
    try {
      const corsProxy = 'https://corsproxy.io/?';
      const proxyResponse = await axios.get(`${corsProxy}${encodeURIComponent(url)}`, {
        headers: advancedHeaders,
        timeout: 15000
      });
      
      return proxyResponse.data;
    } catch (proxyError) {
      // Thử proxy khác
      try {
        const allOriginsProxy = 'https://api.allorigins.win/raw?url=';
        const proxyResponse2 = await axios.get(`${allOriginsProxy}${encodeURIComponent(url)}`, {
          timeout: 15000
        });
        
        return proxyResponse2.data;
      } catch (finalError) {
        throw new Error(`Không thể truy cập URL: ${url}`);
      }
    }
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const from = parseInt(searchParams.get("from") || "1");
  const to = parseInt(searchParams.get("to") || "1");
  const all = searchParams.get("all") === "true";
  const singleMode = searchParams.get("single") === "true";

  if (!url) return NextResponse.json({ error: "Thiếu link nguồn" }, { status: 400 });

  // Nếu là mode crawl một phim cụ thể
  if (singleMode) {
    const result = await crawlSingleMovie(url);
    return NextResponse.json(result);
  }

  // Nếu là mode crawl nhiều phim
  let result;
  if (url.includes("ophim")) {
    result = await crawlOphimManual(url, from, to, all);
  } else if (url.includes("phimmoi")) {
    result = await importedCrawlPhimmoiManual(url, from, to, all);
  } else {
    return NextResponse.json({ error: "Chưa hỗ trợ nguồn này" }, { status: 400 });
  }

  return NextResponse.json({ success: true, result });
}

// Ví dụ crawl ophim
async function crawlOphimManual(url: string, from: number, to: number, all: boolean) {
  // Lấy slug từ url
  const slug = url.split("/").pop();
  const res = await axios.get(`https://ophim1.com/phim/${slug}`);
  let episodes = res.data.episodes;
  if (!all) {
    episodes = episodes.slice(from - 1, to); // Lấy tập từ from đến to
  }
  // Lưu vào DB hoặc trả về kết quả
  return {
    name: res.data.movie.name,
    slug: res.data.movie.slug,
    episodes,
    // ... các trường khác
  };
}

// Ví dụ crawl phimmoi (giả lập)
async function crawlPhimmoiManual(url: string, from: number, to: number, all: boolean) {
  // Tùy cấu trúc web, dùng axios + cheerio để parse HTML
  // ...
  return {};
} 