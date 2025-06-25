import axios from "axios";
import * as cheerio from "cheerio";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { connectToDatabase } from "@/lib/mongodb";
import Movie from "@/models/Movie";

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
  'Connection': 'keep-alive'
};

// Hàm tải và lưu hình ảnh
async function downloadImage(url: string, type: 'poster' | 'thumb' = 'poster') {
  try {
    if (!url || !url.startsWith('http')) return '';
    
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', type);
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    
    const response = await axios({ 
      url, 
      method: 'GET', 
      responseType: 'arraybuffer',
      headers: advancedHeaders
    });
    
    let ext = path.extname(url).split('?')[0] || '.jpg';
    if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) ext = '.jpg';
    
    const fileName = `${uuidv4()}${ext}`;
    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, response.data);
    
    return `/uploads/${type}/${fileName}`;
  } catch (error) {
    console.error("Lỗi khi tải hình ảnh:", error);
    return '';
  }
}

// Hàm fetch nội dung trang web với khả năng retry và proxy
async function fetchWithFallback(url: string): Promise<string> {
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

// Hàm chuẩn hóa slug
function normalizeSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')  // Loại bỏ dấu tiếng Việt
    .replace(/[^\w\s-]/g, '')  // Loại bỏ ký tự đặc biệt
    .replace(/\s+/g, '-')      // Thay thế khoảng trắng bằng dấu gạch ngang
    .replace(/-+/g, '-')       // Loại bỏ nhiều dấu gạch ngang liên tiếp
    .replace(/^-+|-+$/g, '');  // Loại bỏ dấu gạch ngang ở đầu và cuối
}

// Định nghĩa các interface
interface EpisodeItem {
  name: string;
  slug: string;
  filename: string;
  link_embed: string;
  link_m3u8: string;
}

interface ServerItem {
  server_name: string;
  server_data: EpisodeItem[];
}

interface Episode {
  server_name: string;
  server_data: ServerItem[];
}

// Hàm truy cập trang xem phim để lấy URL video thực tế
async function extractVideoUrl(url: string): Promise<string> {
  try {
    console.log(`Đang truy cập trang xem phim: ${url}`);
    const html = await fetchWithFallback(url);
    const $ = cheerio.load(html);
    
    // Tìm URL video trong các script
    let videoUrl = '';
    
    // Tìm trong các thẻ script
    $('script').each((i, el) => {
      const scriptContent = $(el).html() || '';
      
      // Tìm các mẫu phổ biến chứa link video
      if (scriptContent.includes('player.src') || 
          scriptContent.includes('sources:') || 
          scriptContent.includes('.m3u8') || 
          scriptContent.includes('.mp4')) {
        
        // Tìm link m3u8
        const m3u8Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/);
        if (m3u8Match) {
          videoUrl = m3u8Match[1];
          return false; // break each loop
        }
        
        // Tìm link mp4
        const mp4Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.mp4[^"'\s]*)/);
        if (mp4Match) {
          videoUrl = mp4Match[1];
          return false; // break each loop
        }
        
        // Tìm mẫu như source: "url"
        const sourceMatch = scriptContent.match(/source\s*:\s*["']([^"']+)["']/);
        if (sourceMatch && sourceMatch[1]) {
          const sourceUrl = sourceMatch[1];
          if (sourceUrl.includes('.m3u8') || sourceUrl.includes('.mp4')) {
            videoUrl = sourceUrl;
            return false; // break each loop
          }
        }
        
        // Tìm mẫu như file: "url"
        const fileMatch = scriptContent.match(/file\s*:\s*["']([^"']+)["']/);
        if (fileMatch && fileMatch[1]) {
          const fileUrl = fileMatch[1];
          if (fileUrl.includes('.m3u8') || fileUrl.includes('.mp4')) {
            videoUrl = fileUrl;
            return false; // break each loop
          }
        }
      }
    });
    
    // Tìm trong các thẻ video
    if (!videoUrl) {
      const videoSrc = $('video source').attr('src') || $('video').attr('src');
      if (videoSrc) {
        videoUrl = videoSrc;
      }
    }
    
    // Tìm trong các thẻ iframe
    if (!videoUrl) {
      const iframeSrc = $('iframe').attr('src');
      if (iframeSrc && iframeSrc.startsWith('http')) {
        try {
          const iframeHtml = await fetchWithFallback(iframeSrc);
          const $iframe = cheerio.load(iframeHtml);
          
          // Tìm trong các thẻ script của iframe
          $iframe('script').each((i, el) => {
            const scriptContent = $iframe(el).html() || '';
            
            // Tìm link m3u8
            const m3u8Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/);
            if (m3u8Match) {
              videoUrl = m3u8Match[1];
              return false; // break each loop
            }
            
            // Tìm link mp4
            const mp4Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.mp4[^"'\s]*)/);
            if (mp4Match) {
              videoUrl = mp4Match[1];
              return false; // break each loop
            }
          });
          
          // Tìm trong các thẻ video của iframe
          if (!videoUrl) {
            const iframeVideoSrc = $iframe('video source').attr('src') || $iframe('video').attr('src');
            if (iframeVideoSrc) {
              videoUrl = iframeVideoSrc;
            }
          }
        } catch (error) {
          console.log('Lỗi khi truy cập iframe:', error);
        }
      }
    }
    
    return videoUrl;
  } catch (error) {
    console.log('Lỗi khi truy cập trang xem phim:', error);
    return '';
  }
}

// Hàm trích xuất URL video từ trang hh3dsub.com
async function extractHH3DSubVideo(url: string): Promise<string> {
  try {
    console.log(`Đang truy cập trang xem phim HH3DSub: ${url}`);
    const html = await fetchWithFallback(url);
    const $ = cheerio.load(html);
    
    // Tìm iframe chứa video
    const iframeUrl = $('iframe').attr('src');
    if (iframeUrl) {
      console.log(`Đã tìm thấy iframe: ${iframeUrl}`);
      
      // Truy cập iframe để lấy nội dung
      try {
        const iframeHtml = await fetchWithFallback(iframeUrl);
        const $iframe = cheerio.load(iframeHtml);
        
        // Tìm trong các thẻ script của iframe
        let videoUrl = '';
        $iframe('script').each((i, el) => {
          const scriptContent = $iframe(el).html() || '';
          
          // Tìm mẫu như source: "url" hoặc file: "url"
          const sourceMatch = scriptContent.match(/source\s*:\s*["']([^"']+)["']/);
          if (sourceMatch && sourceMatch[1]) {
            videoUrl = sourceMatch[1];
            return false; // break each loop
          }
          
          const fileMatch = scriptContent.match(/file\s*:\s*["']([^"']+)["']/);
          if (fileMatch && fileMatch[1]) {
            videoUrl = fileMatch[1];
            return false; // break each loop
          }
          
          // Tìm link m3u8
          const m3u8Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/);
          if (m3u8Match) {
            videoUrl = m3u8Match[1];
            return false; // break each loop
          }
          
          // Tìm link mp4
          const mp4Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.mp4[^"'\s]*)/);
          if (mp4Match) {
            videoUrl = mp4Match[1];
            return false; // break each loop
          }
        });
        
        if (videoUrl) {
          console.log(`Đã tìm thấy URL video trong iframe: ${videoUrl}`);
          return videoUrl;
        }
      } catch (iframeError) {
        console.log(`Lỗi khi truy cập iframe: ${iframeError}`);
      }
    }
    
    // Nếu không tìm thấy trong iframe, thử tìm trong các script của trang chính
    let mainVideoUrl = '';
    $('script').each((i, el) => {
      const scriptContent = $(el).html() || '';
      
      if (scriptContent.includes('player') || 
          scriptContent.includes('video') || 
          scriptContent.includes('.m3u8') || 
          scriptContent.includes('.mp4')) {
        
        // Tìm link m3u8
        const m3u8Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/);
        if (m3u8Match) {
          mainVideoUrl = m3u8Match[1];
          return false; // break each loop
        }
        
        // Tìm link mp4
        const mp4Match = scriptContent.match(/(https?:\/\/[^"'\s]+\.mp4[^"'\s]*)/);
        if (mp4Match) {
          mainVideoUrl = mp4Match[1];
          return false; // break each loop
        }
      }
    });
    
    if (mainVideoUrl) {
      console.log(`Đã tìm thấy URL video trong trang chính: ${mainVideoUrl}`);
      return mainVideoUrl;
    }
    
    console.log('Không tìm thấy URL video');
    return '';
  } catch (error) {
    console.log(`Lỗi khi trích xuất video từ HH3DSub: ${error}`);
    return '';
  }
}

// Hàm crawl một phim cụ thể từ URL
export async function crawlSingleMovie(url: string) {
  try {
    // Xác định nguồn phim từ URL
    if (url.includes("ophim")) {
      // Xử lý cho ophim
      // Lấy slug từ URL ophim
      const slug = url.split('/').pop() || '';
      
      // Gọi API lấy thông tin chi tiết phim
      const response = await axios.get(`https://ophim1.com/phim/${slug}`);
      const movieData = response.data.movie;
      const episodes = response.data.episodes;
      
      // Tải hình ảnh poster và thumbnail
      let posterUrl = '';
      let thumbUrl = '';
      
      if (movieData.poster_url) {
        posterUrl = await downloadImage(movieData.poster_url, 'poster');
      }
      
      if (movieData.thumb_url) {
        thumbUrl = await downloadImage(movieData.thumb_url, 'thumb');
      }
      
      // Tạo object dữ liệu phim
      const processedMovie = {
        name: movieData.name,
        origin_name: movieData.origin_name,
        slug: movieData.slug,
        poster: posterUrl,
        thumb: thumbUrl,
        year: movieData.year,
        category: movieData.category,
        country: movieData.country,
        episodes: episodes,
        content: movieData.content,
        status: movieData.status,
        quality: movieData.quality,
        lang: movieData.lang,
        director: movieData.director,
        actor: movieData.actor,
        type: movieData.type,
        duration: movieData.time,
        created_at: new Date(),
        updated_at: new Date(),
      };
      
      // Lưu vào database
      await connectToDatabase();
      const existingMovie = await Movie.findOne({ slug: processedMovie.slug });
      let result = '';
      
      if (existingMovie) {
        // Cập nhật phim đã tồn tại
        Object.assign(existingMovie, processedMovie);
        await existingMovie.save();
        result = 'updated';
      } else {
        // Tạo phim mới
        await Movie.create(processedMovie);
        result = 'created';
      }
      
      return {
        success: true,
        source: 'ophim',
        slug,
        result,
        movie: processedMovie
      };
    } else {
      // Xử lý cho các nguồn khác (phimmoi, hoathinh3d, hh3dsub...)
      try {
        // Tải HTML từ URL
        const html = await fetchWithFallback(url);
        const $ = cheerio.load(html);
        
        // Trích xuất thông tin cơ bản
        let name = $('title').text().trim();
        let origin_name = '';
        let content = '';
        let poster_url = '';
        let thumb_url = '';
        let slug = '';
        
        // Thử nhiều selector khác nhau để lấy thông tin
        // Tên phim
        if ($('.movie-title h1').length) {
          name = $('.movie-title h1').text().trim();
          origin_name = $('.movie-title h2').text().trim();
        } else if ($('.movie-detail .title').length) {
          name = $('.movie-detail .title').text().trim();
        } else if ($('h1.title').length) {
          name = $('h1.title').text().trim();
        } else if ($('header h1.Title').length) {
          name = $('header h1.Title').text().trim();
          origin_name = $('header h2.SubTitle').text().trim();
        }
        
        // Nội dung
        if ($('.film-content').length) {
          content = $('.film-content').text().trim();
        } else if ($('.movie-detail .content').length) {
          content = $('.movie-detail .content').text().trim();
        } else if ($('.description').length) {
          content = $('.description').text().trim();
        } else if ($('header .Description').length) {
          content = $('header .Description').text().trim();
        }
        
        // Poster
        if ($('.movie-detail .poster img').attr('src')) {
          poster_url = $('.movie-detail .poster img').attr('src') || '';
        } else if ($('.movie-poster img').attr('src')) {
          poster_url = $('.movie-poster img').attr('src') || '';
        } else if ($('meta[property="og:image"]').attr('content')) {
          poster_url = $('meta[property="og:image"]').attr('content') || '';
        } else if ($('.Image img').attr('src')) {
          poster_url = $('.Image img').attr('src') || '';
        }
        
        // Kiểm tra và loại bỏ logo
        if (poster_url && (
            poster_url.includes('logotot.png') || 
            poster_url.includes('logo.png') || 
            poster_url.includes('site-logo') ||
            poster_url.includes('logo-site') ||
            poster_url.includes('header-logo')
          )) {
          console.log('Đã phát hiện logo, bỏ qua:', poster_url);
          poster_url = '';
        }
        
        thumb_url = poster_url;
        
        // Xử lý đặc biệt cho hh3dsub.com
        if (url.includes('hh3dsub.com')) {
          // Tìm hình ảnh phim trong các phần tử khác nhau
          const possibleSelectors = [
            '.Image img', // Thử lấy từ ảnh chính
            '.TPost .Image img', // Selector cho poster trong TPost
            '#Poster img', // Selector cho poster chính
            '.wp-post-image', // Class phổ biến cho ảnh đại diện bài viết
            '.MoviePoster img', // Selector khác cho poster
            '.BannerBg', // Banner background có thể chứa ảnh
            'img.poster', // Img với class poster
            'img[alt*="poster"]', // Img với alt chứa từ poster
            'img[alt*="thumbnail"]' // Img với alt chứa từ thumbnail
          ];
          
          // Thử từng selector cho đến khi tìm được ảnh
          for (const selector of possibleSelectors) {
            const imgElement = $(selector);
            if (imgElement.length > 0) {
              const imgSrc = imgElement.attr('src') || imgElement.attr('data-src') || imgElement.attr('data-lazy-src');
              if (imgSrc && !imgSrc.includes('logotot.png')) {
                poster_url = imgSrc;
                thumb_url = imgSrc;
                break;
              }
            }
          }
          
          // Nếu vẫn không tìm được, thử lấy từ background-image
          if ((!poster_url || poster_url.includes('logotot.png')) && $('.BannerBg').length > 0) {
            const bgStyle = $('.BannerBg').attr('style');
            if (bgStyle) {
              const bgMatch = bgStyle.match(/background-image:\s*url\(['"]?(.*?)['"]?\)/i);
              if (bgMatch && bgMatch[1]) {
                poster_url = bgMatch[1];
                thumb_url = bgMatch[1];
              }
            }
          }
          
          // Thử lấy từ thẻ meta OpenGraph
          if (!poster_url || poster_url.includes('logotot.png')) {
            const ogImage = $('meta[property="og:image"]').attr('content');
            if (ogImage && !ogImage.includes('logotot.png')) {
              poster_url = ogImage;
              thumb_url = ogImage;
            }
          }
          
          // Nếu vẫn không tìm được, thử lấy từ bất kỳ ảnh nào trên trang
          if (!poster_url || poster_url.includes('logotot.png')) {
            $('img').each((i, el) => {
              const imgSrc = $(el).attr('src');
              // Lấy ảnh đầu tiên có kích thước lớn và không phải logo
              if (imgSrc && !imgSrc.includes('logotot.png') && !imgSrc.includes('logo') && 
                  !imgSrc.includes('icon') && !imgSrc.includes('banner')) {
                poster_url = imgSrc;
                thumb_url = imgSrc;
                return false; // break each loop
              }
            });
          }
          
          // Đảm bảo URL là đầy đủ
          if (poster_url && !poster_url.startsWith('http')) {
            poster_url = poster_url.startsWith('/') 
              ? `https://hh3dsub.com${poster_url}`
              : `https://hh3dsub.com/${poster_url}`;
          }
          
          if (thumb_url && !thumb_url.startsWith('http')) {
            thumb_url = thumb_url.startsWith('/') 
              ? `https://hh3dsub.com${thumb_url}`
              : `https://hh3dsub.com/${thumb_url}`;
          }
          
          console.log(`Đã tìm thấy poster_url: ${poster_url}`);
          console.log(`Đã tìm thấy thumb_url: ${thumb_url}`);
        }
        
        // Tạo slug từ URL hoặc tên phim
        const urlParts = url.split('/');
        if (urlParts.length > 0) {
          const lastPart = urlParts[urlParts.length - 1];
          if (lastPart && !lastPart.includes('?')) {
            slug = lastPart.replace('.html', '');
          }
        }
        
        if (!slug) {
          slug = normalizeSlug(name);
        }
        
        // Trích xuất các thông tin khác
        const category: string[] = [];
        const country: string[] = [];
        let year = '0';
        let type = 'single';
        let director = '';
        const actor: string[] = [];
        let duration = '';
        
        // Trích xuất thông tin từ trang hh3dsub.com
        if (url.includes('hh3dsub.com')) {
          // Lấy thông tin quốc gia
          const countryText = $('.InfoList li:contains("Quốc gia:")').text().trim();
          if (countryText) {
            const countryMatch = countryText.match(/Quốc gia:\s*(.*)/);
            if (countryMatch && countryMatch[1]) {
              country.push(countryMatch[1].trim());
            }
          }
          
          // Lấy năm phát hành
          const yearText = $('.Info .Date').text().trim();
          if (yearText) {
            const yearMatch = yearText.match(/\d{4}/);
            if (yearMatch) {
              year = yearMatch[0];
            }
          }
          
          // Xác định loại phim
          if ($('.latest_eps a').length > 1) {
            type = 'series';
          }
          
          // Lấy thời lượng
          const durationText = $('.InfoList li:contains("Thời lượng:")').text().trim();
          if (durationText) {
            const durationMatch = durationText.match(/Thời lượng:\s*(.*)/);
            if (durationMatch && durationMatch[1]) {
              duration = durationMatch[1].trim();
            }
          }
          
          // Thêm thể loại mặc định cho hoạt hình
          category.push('Hoạt Hình');
          category.push('Anime');
          
          // Trích xuất danh sách tập phim
          const episodes: Episode[] = [];
          const serverItems: ServerItem[] = [];
          const episodeItems: EpisodeItem[] = [];
          
          // Lấy danh sách tập phim
          $('.latest_eps a').each((i, el) => {
            const epName = $(el).text().trim();
            const link = $(el).attr('href') || '';
            
            // Tạo URL đầy đủ nếu link là đường dẫn tương đối
            const fullLink = link.startsWith('http') ? link : `https://hh3dsub.com${link}`;
            
            episodeItems.push({
              name: epName,
              slug: epName,
              filename: fullLink,
              link_embed: fullLink,
              link_m3u8: fullLink
            });
          });
          
          // Nếu có tập phim, thử truy cập tập đầu tiên để lấy link video
          if (episodeItems.length > 0 && episodeItems[0].filename) {
            try {
              console.log(`Đang truy cập tập phim đầu tiên: ${episodeItems[0].filename}`);
              
              // Lấy URL video thực tế từ trang xem phim
              let videoUrl = '';
              
              // Nếu là trang hh3dsub.com, sử dụng hàm đặc biệt
              if (url.includes('hh3dsub.com')) {
                videoUrl = await extractHH3DSubVideo(episodeItems[0].filename);
              } else {
                videoUrl = await extractVideoUrl(episodeItems[0].filename);
              }
              
              if (videoUrl) {
                console.log(`Đã tìm thấy URL video: ${videoUrl}`);
                episodeItems[0].link_m3u8 = videoUrl;
                episodeItems[0].link_embed = episodeItems[0].filename;
              }
              
              // Thử truy cập các tập khác để lấy link video
              for (let i = 1; i < Math.min(episodeItems.length, 3); i++) {
                try {
                  const epLink = episodeItems[i].filename;
                  console.log(`Đang truy cập tập phim ${i+1}: ${epLink}`);
                  
                  // Lấy URL video thực tế từ trang xem phim
                  let epVideoUrl = '';
                  
                  // Nếu là trang hh3dsub.com, sử dụng hàm đặc biệt
                  if (url.includes('hh3dsub.com')) {
                    epVideoUrl = await extractHH3DSubVideo(epLink);
                  } else {
                    epVideoUrl = await extractVideoUrl(epLink);
                  }
                  
                  if (epVideoUrl) {
                    console.log(`Đã tìm thấy URL video cho tập ${i+1}: ${epVideoUrl}`);
                    episodeItems[i].link_m3u8 = epVideoUrl;
                    episodeItems[i].link_embed = epLink;
                  }
                } catch (epError) {
                  console.log(`Lỗi khi truy cập tập ${i+1}:`, epError);
                }
              }
            } catch (episodeError) {
              console.log('Lỗi khi truy cập tập phim:', episodeError);
            }
          }
          
          if (episodeItems.length) {
            serverItems.push({
              server_name: "Máy chủ chính",
              server_data: episodeItems
            });
            
            episodes.push({
              server_name: "HH3DSub",
              server_data: serverItems
            });
          }
          
          // Nếu vẫn không tìm được hình ảnh, thử truy cập trang xem phim đầu tiên
          if ((!poster_url || poster_url.includes('logotot.png')) && episodeItems.length > 0) {
            try {
              console.log('Thử truy cập trang xem phim để lấy hình ảnh...');
              const episodeUrl = episodeItems[0].filename;
              const episodeHtml = await fetchWithFallback(episodeUrl);
              const $episode = cheerio.load(episodeHtml);
              
              // Thử tìm hình ảnh trong trang xem phim
              const episodeImage = $episode('meta[property="og:image"]').attr('content') || 
                                $episode('.Image img').attr('src') || 
                                $episode('#Poster img').attr('src');
              
              if (episodeImage && !episodeImage.includes('logotot.png')) {
                console.log('Đã tìm thấy hình ảnh từ trang xem phim:', episodeImage);
                poster_url = episodeImage;
                thumb_url = episodeImage;
                
                // Đảm bảo URL là đầy đủ
                if (poster_url && !poster_url.startsWith('http')) {
                  poster_url = poster_url.startsWith('/') 
                    ? `https://hh3dsub.com${poster_url}`
                    : `https://hh3dsub.com/${poster_url}`;
                }
              }
            } catch (episodeError) {
              console.log('Lỗi khi truy cập trang xem phim để lấy hình ảnh:', episodeError);
            }
          }
          
          // Nếu vẫn không tìm được hình ảnh, sử dụng hình mặc định
          if (!poster_url || poster_url.includes('logotot.png')) {
            console.log('Không tìm thấy hình ảnh phù hợp, sử dụng hình mặc định');
            poster_url = '/placeholder-poster.jpg';
            thumb_url = '/placeholder-image.jpg';
          } else {
            console.log(`Đã tìm thấy poster_url: ${poster_url}`);
            console.log(`Đã tìm thấy thumb_url: ${thumb_url}`);
          }
          
          // Tạo đối tượng phim với episodes
          const movieData = {
            name: name || 'Không có tên',
            origin_name: origin_name || name || 'Không có tên',
            slug: normalizeSlug(slug),
            poster: '',
            thumb: '',
            content: content || '',
            type,
            status: 'ongoing',
            thumb_url,
            poster_url,
            category,
            country,
            year: year.toString(),
            director,
            actor,
            duration,
            episodes: episodes,
            created_at: new Date(),
            updated_at: new Date()
          };
          
          // Tải hình ảnh
          if (poster_url) {
            movieData.poster = await downloadImage(poster_url, 'poster');
          }
          
          if (thumb_url) {
            movieData.thumb = await downloadImage(thumb_url, 'thumb');
          }
          
          // Lưu vào database
          await connectToDatabase();
          const existingMovie = await Movie.findOne({ slug: movieData.slug });
          let result = '';
          
          if (existingMovie) {
            // Cập nhật phim đã tồn tại
            Object.assign(existingMovie, movieData);
            await existingMovie.save();
            result = 'updated';
          } else {
            // Tạo phim mới
            await Movie.create(movieData);
            result = 'created';
          }
          
          return {
            success: true,
            source: 'hh3dsub',
            slug: movieData.slug,
            result,
            movie: movieData
          };
        }
        
        // Kiểm tra xem có phải phim bộ không
        if ($('.episodes-list').length || $('.list-episodes').length) {
          type = 'series';
        }
        
        // Tải hình ảnh
        let posterLocalPath = '';
        let thumbLocalPath = '';
        
        if (poster_url) {
          posterLocalPath = await downloadImage(poster_url, 'poster');
        }
        
        if (thumb_url) {
          thumbLocalPath = await downloadImage(thumb_url, 'thumb');
        }
        
        // Tạo đối tượng phim
        const movieData = {
          name: name || 'Không có tên',
          origin_name: origin_name || name || 'Không có tên',
          slug: normalizeSlug(slug),
          poster: posterLocalPath,
          thumb: thumbLocalPath,
          content: content || '',
          type,
          status: 'ongoing',
          thumb_url,
          poster_url,
          category,
          country,
          year: year.toString(),
          director: '',
          actor: [],
          duration: '',
          created_at: new Date(),
          updated_at: new Date()
        };
        
        // Lưu vào database
        await connectToDatabase();
        const existingMovie = await Movie.findOne({ slug: movieData.slug });
        let result = '';
        
        if (existingMovie) {
          // Cập nhật phim đã tồn tại
          Object.assign(existingMovie, movieData);
          await existingMovie.save();
          result = 'updated';
        } else {
          // Tạo phim mới
          await Movie.create(movieData);
          result = 'created';
        }
        
        return {
          success: true,
          source: 'custom',
          slug: movieData.slug,
          result,
          movie: movieData
        };
      } catch (error: any) {
        return {
          success: false,
          error: `Lỗi khi xử lý URL: ${error.message}`
        };
      }
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Lỗi khi crawl phim"
    };
  }
} 