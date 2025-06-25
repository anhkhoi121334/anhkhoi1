import axios from "axios";
import * as cheerio from "cheerio";

export async function crawlPhimmoiManual(url: string, from: number, to: number, all: boolean) {
  try {
    // Headers nâng cao để vượt qua bảo vệ anti-bot
    const headers = {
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
      'Connection': 'keep-alive'
    };

    // Tùy cấu trúc web, dùng axios + cheerio để parse HTML
    const response = await axios.get(url, { headers });
    const $ = cheerio.load(response.data);
    
    // Lấy thông tin phim
    const name = $('.movie-title h1').text().trim();
    const origin_name = $('.movie-title h2').text().trim();
    
    // Lấy danh sách tập phim
    const episodes = [];
    const servers = $('.list-server');
    
    if (servers.length) {
      // Xử lý tùy chọn lấy tập từ from đến to
      let episodeItems = [];
      
      $('.episodes a').each((i, el) => {
        const epName = $(el).text().trim();
        const link = $(el).attr('href') || '';
        
        episodeItems.push({
          name: epName,
          link
        });
      });
      
      // Lọc theo tùy chọn from, to
      if (!all) {
        episodeItems = episodeItems.slice(from - 1, to);
      }
      
      episodes.push(...episodeItems);
    }
    
    return {
      name,
      origin_name,
      episodes,
      url
    };
  } catch (error) {
    console.error("Lỗi khi crawl phimmoi:", error);
    return {
      error: "Lỗi khi crawl phimmoi"
    };
  }
} 