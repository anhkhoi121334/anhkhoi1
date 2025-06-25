import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import Movie from '@/models/Movie';
import { connectToDatabase } from '@/lib/mongodb';

// Định nghĩa các kiểu dữ liệu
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

interface MovieData {
  name: string;
  origin_name: string;
  slug: string;
  poster: string;
  thumb: string;
  content: string;
  type: string;
  status: string;
  thumb_url: string;
  poster_url: string;
  episodes?: Episode[];
  category: string[];
  country: string[];
  year: string;
  director: string;
  actor: string[];
  duration: string;
  created_at: Date;
  updated_at: Date;
}

// Danh sách các proxy API có thể sử dụng
const PROXY_APIS = [
  // Proxy nội bộ (sử dụng đầu tiên vì đáng tin cậy hơn)
  'internal',
  // Các proxy bên ngoài
  'https://api.allorigins.win/raw?url=',
  'https://cors-anywhere.herokuapp.com/',
  'https://api.codetabs.com/v1/proxy?quest='
];

// Hàm kiểm tra sức khỏe các proxy
async function getWorkingProxy(): Promise<string> {
  console.log('Kiểm tra sức khỏe các proxy...');
  
  // Luôn ưu tiên proxy nội bộ đầu tiên
  console.log('Sử dụng proxy nội bộ');
  return PROXY_APIS[0];
}

// Hàm tải và lưu hình ảnh
async function downloadImage(imageUrl: string, type: 'poster' | 'thumb'): Promise<string> {
  try {
    // Kiểm tra URL
    if (!imageUrl || !imageUrl.startsWith('http')) {
      return '';
    }
    
    // Tạo thư mục nếu không tồn tại
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', type);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    // Tạo tên file duy nhất
    const fileExtension = path.extname(imageUrl) || '.jpg';
    const fileName = `${uuidv4()}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);
    const publicPath = `/uploads/${type}/${fileName}`;
    
    // Tải hình ảnh
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.status}`);
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Lưu file
    fs.writeFileSync(filePath, buffer);
    
    return publicPath;
  } catch (error) {
    console.error('Error downloading image:', error);
    return '';
  }
}

// Crawler cho các website phim phổ biến
const siteHandlers: { [key: string]: (url: string, html: string) => Promise<MovieData> } = {
  // Xử lý trang phimmoiplus.net
  'phimmoiplus.net': async (url: string, html: string) => {
    try {
      const $ = cheerio.load(html);
      
      // Trích xuất thông tin cơ bản
      const name = $('.movie-detail .dp-i-c-title h1').text().trim();
      const origin_name = $('.movie-detail .dp-i-c-title h2').text().trim();
      
      // Trích xuất nội dung
      const content = $('.film-content').text().trim();
      
      // Trích xuất hình ảnh
      const poster_url = $('.movie-detail .dp-i-c-poster img').attr('src') || '';
      const thumb_url = poster_url;
      
      // Tạo slug từ tên phim
      const slug = name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')  // Loại bỏ dấu tiếng Việt
        .replace(/[^\w\s-]/g, '')  // Loại bỏ ký tự đặc biệt
        .replace(/\s+/g, '-')      // Thay thế khoảng trắng bằng dấu gạch ngang
        .replace(/-+/g, '-')       // Loại bỏ nhiều dấu gạch ngang liên tiếp
        .replace(/^-+|-+$/g, '');  // Loại bỏ dấu gạch ngang ở đầu và cuối
      
      // Trích xuất các thông tin khác
      let year = '0';
      const country: string[] = [];
      const category: string[] = [];
      const actor: string[] = [];
      let director = '';
      let duration = '';
      
      // Parse thông tin chi tiết
      // Cheerio "each" method type is difficult to match with TypeScript
      $('.movie-detail .elements').each((i, el) => {
        const label = $(el).find('.e-label').text().trim();
        
        if (label.includes('Đạo diễn')) {
          director = $(el).find('.e-content').text().trim();
        } 
        else if (label.includes('Diễn viên')) {
          // Cheerio element iteration with complex DOM operations
          $(el).find('.e-content a').each((i, a) => {
            actor.push($(a).text().trim());
          });
        }
        else if (label.includes('Thể loại')) {
          // Cheerio element iteration with complex DOM operations
          $(el).find('.e-content a').each((i, a) => {
            category.push($(a).text().trim());
          });
        }
        else if (label.includes('Quốc gia')) {
          // Cheerio element iteration with complex DOM operations
          $(el).find('.e-content a').each((i, a) => {
            country.push($(a).text().trim());
          });
        }
        else if (label.includes('Thời lượng')) {
          duration = $(el).find('.e-content').text().trim();
        }
        else if (label.includes('Năm phát hành')) {
          const yearText = $(el).find('.e-content').text().trim();
          const yearMatch = yearText.match(/\d{4}/);
          if (yearMatch) {
            year = yearMatch[0];
          }
        }
      });

      // Trích xuất danh sách tập phim
      const episodes: Episode[] = [];
      const servers = $('.list-server');
      
      if (servers.length) {
        const serverItems: ServerItem[] = [];
        
        // @ts-ignore
        $('.list-server .server-item').each((i, el) => {
          const serverName = $(el).text().trim();
          const episodeItems: EpisodeItem[] = [];
          
          // Tìm các tập của server này
          const nextServer = $(el).next('.episodes');
          if (nextServer.length) {
            // @ts-ignore
            nextServer.find('a').each((j, ep) => {
              const epName = $(ep).text().trim();
              const link = $(ep).attr('href') || '';
              
              episodeItems.push({
                name: epName,
                slug: epName,
                filename: link,
                link_embed: link,
                link_m3u8: link
              });
            });
          }
          
          if (episodeItems.length) {
            serverItems.push({
              server_name: serverName,
              server_data: episodeItems
            });
          }
        });
        
        if (serverItems.length) {
          episodes.push({
            server_name: "Máy chủ #1",
            server_data: serverItems
          });
        }
      }
      
      // Tải và lưu poster và thumbnail
      let posterLocalPath = '';
      let thumbLocalPath = '';
      
      if (poster_url) {
        posterLocalPath = await downloadImage(poster_url, 'poster');
      }
      
      if (thumb_url) {
        thumbLocalPath = await downloadImage(thumb_url, 'thumb');
      }
      
      // Tạo object dữ liệu phim
      const movieData: MovieData = {
        name,
        origin_name,
        slug,
        poster: posterLocalPath,
        thumb: thumbLocalPath,
        content,
        type: duration.includes('tập') ? 'series' : 'single',
        status: 'ongoing',
        thumb_url,
        poster_url,
        episodes,
        category,
        country,
        year: year.toString(),
        director,
        actor,
        duration,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      return movieData;
    } catch (error) {
      console.error("Lỗi khi parse phimmoiplus:", error);
      throw error;
    }
  },
  
  // Xử lý trang phimmoi.net
  'phimmoi.net': async (url: string, html: string) => {
    try {
      const $ = cheerio.load(html);
      
      // Trích xuất thông tin cơ bản
      const name = $('.movie-title .title-1').text().trim();
      const origin_name = $('.movie-title .title-2').text().trim();
      
      // Trích xuất nội dung
      const content = $('.movie-detail .block-wrapper').text().trim();
      
      // Trích xuất hình ảnh
      const poster_url = $('.movie-l-img img').attr('src') || '';
      const thumb_url = poster_url;
      
      // Tạo slug từ tên phim
      const slug = name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')  // Loại bỏ dấu tiếng Việt
        .replace(/[^\w\s-]/g, '')  // Loại bỏ ký tự đặc biệt
        .replace(/\s+/g, '-')      // Thay thế khoảng trắng bằng dấu gạch ngang
        .replace(/-+/g, '-')       // Loại bỏ nhiều dấu gạch ngang liên tiếp
        .replace(/^-+|-+$/g, '');  // Loại bỏ dấu gạch ngang ở đầu và cuối
      
      // Trích xuất các thông tin khác từ movie-meta-info
      let year = '0';
      const country: string[] = [];
      const category: string[] = [];
      const actor: string[] = [];
      let director = '';
      let duration = '';
      
      $('.movie-dd').each((i, el) => {
        const label = $(el).prev('.movie-dt').text().trim();
        const content = $(el).text().trim();
        
        if (label.includes('Đạo diễn')) {
          director = content;
        } 
        else if (label.includes('Diễn viên')) {
          content.split(',').map(item => actor.push(item.trim()));
        }
        else if (label.includes('Thể loại')) {
          $(el).find('a').each((i, a) => {
            category.push($(a).text().trim());
          });
        }
        else if (label.includes('Quốc gia')) {
          $(el).find('a').each((i, a) => {
            country.push($(a).text().trim());
          });
        }
        else if (label.includes('Thời lượng')) {
          duration = content;
        }
        else if (label.includes('Năm') || label.includes('Phát hành')) {
          const yearMatch = content.match(/\d{4}/);
          if (yearMatch) {
            year = yearMatch[0];
          }
        }
      });
      
      // Xác định loại phim (series/single)
      let type = 'single';
      if ($('#season').length || $('#episodes-json').length) {
        type = 'series';
      }
      
      // Tải và lưu poster và thumbnail
      let posterLocalPath = '';
      let thumbLocalPath = '';
      
      if (poster_url) {
        posterLocalPath = await downloadImage(poster_url, 'poster');
      }
      
      if (thumb_url) {
        thumbLocalPath = await downloadImage(thumb_url, 'thumb');
      }
      
      // Tạo object dữ liệu phim
      const movieData: MovieData = {
        name,
        origin_name,
        slug,
        poster: posterLocalPath,
        thumb: thumbLocalPath,
        content,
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
        created_at: new Date(),
        updated_at: new Date()
      };
      
      return movieData;
    } catch (error) {
      console.error("Lỗi khi parse phimmoi.net:", error);
      throw error;
    }
  },
  
  // Xử lý trang dongphim.net
  'dongphim.net': async (url: string, html: string) => {
    try {
      const $ = cheerio.load(html);
      
      // Trích xuất thông tin cơ bản
      const name = $('.dp-main-title').text().trim();
      const origin_name = $('.dp-sub-title').text().trim();
      
      // Trích xuất nội dung
      const content = $('.dp-content-text').text().trim();
      
      // Trích xuất hình ảnh
      const poster_url = $('.dp-poster img').attr('src') || '';
      const thumb_url = poster_url;
      
      // Tạo slug từ tên phim
      const slug = name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')  // Loại bỏ dấu tiếng Việt
        .replace(/[^\w\s-]/g, '')  // Loại bỏ ký tự đặc biệt
        .replace(/\s+/g, '-')      // Thay thế khoảng trắng bằng dấu gạch ngang
        .replace(/-+/g, '-')       // Loại bỏ nhiều dấu gạch ngang liên tiếp
        .replace(/^-+|-+$/g, '');  // Loại bỏ dấu gạch ngang ở đầu và cuối
      
      // Trích xuất các thông tin khác
      const infoNodes = $('.dp-info .dp-info-item');
      let year = '0';
      const country: string[] = [];
      const category: string[] = [];
      let duration = '';
      let director = '';
      const actor: string[] = [];
      
      infoNodes.each((i, el) => {
        const label = $(el).find('.dp-info-item-title').text().trim();
        
        if (label.includes('Đạo diễn')) {
          director = $(el).find('.dp-info-item-content').text().trim();
        } 
        else if (label.includes('Diễn viên')) {
          $(el).find('.dp-info-item-content').text().trim().split(',').forEach(a => {
            actor.push(a.trim());
          });
        }
        else if (label.includes('Thể loại')) {
          $(el).find('.dp-info-item-content a').each((i, a) => {
            category.push($(a).text().trim());
          });
        }
        else if (label.includes('Quốc gia')) {
          $(el).find('.dp-info-item-content a').each((i, a) => {
            country.push($(a).text().trim());
          });
        }
        else if (label.includes('Thời lượng')) {
          duration = $(el).find('.dp-info-item-content').text().trim();
        }
        else if (label.includes('Năm sản xuất')) {
          const yearText = $(el).find('.dp-info-item-content').text().trim();
          const yearMatch = yearText.match(/\d{4}/);
          if (yearMatch) {
            year = yearMatch[0];
          }
        }
      });
      
      // Xác định loại phim (series/single)
      const type = $('.dp-episodes').length > 0 ? 'series' : 'single';
      
      // Tải và lưu poster và thumbnail
      let posterLocalPath = '';
      let thumbLocalPath = '';
      
      if (poster_url) {
        posterLocalPath = await downloadImage(poster_url, 'poster');
      }
      
      if (thumb_url) {
        thumbLocalPath = await downloadImage(thumb_url, 'thumb');
      }
      
      // Tạo object dữ liệu phim
      const movieData: MovieData = {
        name,
        origin_name,
        slug,
        poster: posterLocalPath,
        thumb: thumbLocalPath,
        content,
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
        created_at: new Date(),
        updated_at: new Date()
      };
      
      return movieData;
    } catch (error) {
      console.error("Lỗi khi parse dongphim:", error);
      throw error;
    }
  },

  // Xử lý trang hoathinh3d.gg
  'hoathinh3d.gg': async (url: string, html: string) => {
    try {
      console.log('Bắt đầu parse hoathinh3d.gg');
      let $ = cheerio.load(html);
      
      // Kiểm tra xem đây có phải là trang xem phim trực tiếp không
      const isWatchPage = url.includes('/xem-phim/') || url.includes('/watch/') || $('.player-wrapper').length > 0 || $('#player').length > 0;
      console.log('Là trang xem phim:', isWatchPage);
      
      // Nếu là trang xem phim, chuyển về trang chi tiết phim
      if (isWatchPage) {
        // Tìm link về trang chi tiết phim
        let detailUrl = '';
        
        // Thử tìm từ breadcrumb hoặc menu
        $('a').each((i, el) => {
          const href = $(el).attr('href') || '';
          const text = $(el).text().trim();
          
          if ((href.includes('/phim/') && !href.includes('/xem-phim/') && !href.includes('/watch/')) || 
              text.includes('Chi tiết phim') || 
              text.includes('Thông tin phim')) {
            detailUrl = href;
            return false; // break the loop
          }
        });
        
        // Nếu không tìm thấy, tạo URL từ URL hiện tại
        if (!detailUrl) {
          // Chuyển từ /xem-phim/ten-phim/1 hoặc /watch/ten-phim/1 thành /phim/ten-phim
          detailUrl = url
            .replace('/xem-phim/', '/phim/')
            .replace('/watch/', '/phim/')
            .split('/')
            .slice(0, -1)
            .join('/');
        }
        
        console.log('Chuyển hướng đến trang chi tiết phim:', detailUrl);
        
        // Nếu có URL chi tiết phim, tải nội dung trang chi tiết
        if (detailUrl) {
          try {
            const detailHtml = await fetchWithFallback(detailUrl);
            console.log(`Đã tải ${detailHtml.length} ký tự HTML từ trang chi tiết phim`);
            
            // Parse lại với HTML mới
            $ = cheerio.load(detailHtml);
            html = detailHtml;
            url = detailUrl;
          } catch (fetchError) {
            console.error('Không thể tải trang chi tiết phim:', fetchError);
            // Tiếp tục với HTML hiện tại
          }
        }
      }
      
      // Trích xuất thông tin cơ bản
      // Thử nhiều selector khác nhau để lấy tên phim
      let name = $('.movie-info .title').text().trim();
      if (!name) {
        name = $('.movie-title h1').text().trim();
      }
      if (!name) {
        name = $('h1.title').text().trim();
      }
      if (!name) {
        name = $('h1').text().trim();
      }
      if (!name) {
        // Lấy từ tiêu đề trang
        const titleText = $('title').text().trim();
        const titleParts = titleText.split('|');
        if (titleParts.length > 0) {
          name = titleParts[0].trim();
        }
      }
      
      console.log('Tên phim:', name);
      
      // Trích xuất tên gốc
      let origin_name = $('.movie-info .aka').text().trim();
      if (!origin_name) {
        origin_name = $('.movie-title h2').text().trim();
      }
      if (!origin_name) {
        origin_name = $('h2.aka').text().trim();
      }
      if (!origin_name) {
        origin_name = $('.aka').text().trim();
      }
      
      // Nếu vẫn không tìm thấy, sử dụng tên phim
      if (!origin_name) {
        origin_name = name;
      }
      
      console.log('Tên gốc:', origin_name);
      
      // Trích xuất nội dung
      let content = $('.movie-info .description').text().trim();
      if (!content) {
        content = $('.description').text().trim();
      }
      if (!content) {
        content = $('.content').text().trim();
      }
      if (!content) {
        content = $('.movie-description').text().trim();
      }
      
      console.log('Nội dung:', content ? content.substring(0, 50) + '...' : 'Không có');
      
      // Trích xuất hình ảnh
      let poster_url = $('.movie-poster img').attr('src') || $('.movie-poster img').attr('data-src');
      if (!poster_url) {
        poster_url = $('.poster img').attr('src') || $('.poster img').attr('data-src');
      }
      if (!poster_url) {
        poster_url = $('.movie-thumbnail img').attr('src') || $('.movie-thumbnail img').attr('data-src');
      }
      if (!poster_url) {
        poster_url = $('img.poster').attr('src') || $('img.poster').attr('data-src');
      }
      if (!poster_url) {
        // Tìm bất kỳ hình ảnh nào có thể là poster
        $('img').each((i, el) => {
          const src = $(el).attr('src') || $(el).attr('data-src');
          if (src && (src.includes('poster') || src.includes('thumb') || src.includes('cover'))) {
            poster_url = src;
            return false; // break the loop
          }
        });
      }
      if (!poster_url) {
        // Lấy hình ảnh đầu tiên nếu không tìm thấy poster
        poster_url = $('img').first().attr('src');
      }
      
      console.log('Poster URL:', poster_url || 'Không tìm thấy');
      
      const thumb_url = poster_url || '';
      
      // Tạo slug từ URL
      let slug = '';
      const urlParts = url.split('/');
      if (urlParts.length > 0) {
        slug = urlParts[urlParts.length - 1];
        if (slug.includes('.html')) {
          slug = slug.replace('.html', '');
        }
      }
      
      if (!slug) {
        // Nếu không lấy được từ URL, tạo từ tên phim
        slug = name.toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')  // Loại bỏ dấu tiếng Việt
          .replace(/[^\w\s-]/g, '')  // Loại bỏ ký tự đặc biệt
          .replace(/\s+/g, '-')      // Thay thế khoảng trắng bằng dấu gạch ngang
          .replace(/-+/g, '-')       // Loại bỏ nhiều dấu gạch ngang liên tiếp
          .replace(/^-+|-+$/g, '');  // Loại bỏ dấu gạch ngang ở đầu và cuối
      }
      console.log('Slug:', slug);
      
      // Trích xuất các thông tin khác
      let year = '0';
      const country: string[] = [];
      const category: string[] = [];
      let duration = '';
      let director = '';
      const actor: string[] = [];
      
      // Trích xuất thông tin từ chi tiết phim
      console.log('Trích xuất thông tin chi tiết');
      
      // Thử nhiều selector khác nhau
      const infoSelectors = [
        '.movie-meta span',
        '.movie-info .meta span',
        '.movie-detail span',
        '.meta span',
        '.info span',
        '.movie-info .info div'
      ];
      
      for (const selector of infoSelectors) {
        $(selector).each((i, el) => {
          const infoText = $(el).text().trim();
          
          if (infoText.includes('Đạo diễn:')) {
            director = infoText.replace('Đạo diễn:', '').trim();
            console.log('Đạo diễn:', director);
          } 
          else if (infoText.includes('Diễn viên:') || infoText.includes('Lồng tiếng:')) {
            const actorText = infoText.replace('Diễn viên:', '').replace('Lồng tiếng:', '').trim();
            actorText.split(',').forEach(a => {
              if (a.trim()) actor.push(a.trim());
            });
            console.log('Diễn viên:', actor.join(', '));
          }
          else if (infoText.includes('Thể loại:')) {
            const categoryText = infoText.replace('Thể loại:', '').trim();
            categoryText.split(',').forEach(c => {
              if (c.trim()) category.push(c.trim());
            });
            console.log('Thể loại:', category.join(', '));
          }
          else if (infoText.includes('Quốc gia:')) {
            const countryText = infoText.replace('Quốc gia:', '').trim();
            countryText.split(',').forEach(c => {
              if (c.trim()) country.push(c.trim());
            });
            console.log('Quốc gia:', country.join(', '));
          }
          else if (infoText.includes('Thời lượng:')) {
            duration = infoText.replace('Thời lượng:', '').trim();
            console.log('Thời lượng:', duration);
          }
          else if (infoText.includes('Năm:') || infoText.includes('Phát hành:')) {
            const yearMatch = infoText.match(/\d{4}/);
            if (yearMatch) {
              year = yearMatch[0];
              console.log('Năm:', year);
            }
          }
        });
        
        // Nếu đã tìm thấy đủ thông tin, không cần tiếp tục
        if (category.length > 0 && country.length > 0) {
          break;
        }
      }
      
      // Thử các selector khác cho thông tin chi tiết
      if (!category.length || !country.length) {
        const labelSelectors = [
          '.label',
          '.info-label',
          '.meta-label',
          '.info-item'
        ];
        
        for (const labelSelector of labelSelectors) {
          $(labelSelector).each((i, el) => {
            const label = $(el).text().trim();
            const value = $(el).next().text().trim();
            
            if (label.includes('Thể loại')) {
              value.split(',').forEach(c => {
                if (c.trim()) category.push(c.trim());
              });
            }
            else if (label.includes('Quốc gia')) {
              value.split(',').forEach(c => {
                if (c.trim()) country.push(c.trim());
              });
            }
            else if (label.includes('Năm phát hành')) {
              const yearMatch = value.match(/\d{4}/);
              if (yearMatch) {
                year = yearMatch[0];
              }
            }
            else if (label.includes('Thời lượng')) {
              duration = value;
            }
            else if (label.includes('Đạo diễn')) {
              director = value;
            }
            else if (label.includes('Diễn viên')) {
              value.split(',').forEach(a => {
                if (a.trim()) actor.push(a.trim());
              });
            }
          });
          
          if (category.length > 0 && country.length > 0) {
            break;
          }
        }
      }
      
      // Xác định loại phim (series/single)
      const episodeSelectors = ['.episodes-list', '.list-episodes', '.episodes', '.episode-list'];
      let type = 'single';
      
      for (const selector of episodeSelectors) {
        if ($(selector).length > 0) {
          type = 'series';
          break;
        }
      }
      
      console.log('Loại phim:', type);
      
      // Trích xuất danh sách tập phim
      const episodes: Episode[] = [];
      if (type === 'series') {
        console.log('Trích xuất danh sách tập phim');
        const serverItems: ServerItem[] = [];
        
        // Sử dụng hàm extractEpisodes để lấy danh sách tập phim
        const { episodeItems, maxPage } = await extractEpisodes($, url, 'hoathinh3d.gg', {
          duration,
          name,
          origin_name
        });
        
        if (episodeItems.length) {
          console.log(`Tổng số tập: ${episodeItems.length} (từ ${maxPage} trang)`);
          serverItems.push({
            server_name: "Máy chủ chính",
            server_data: episodeItems
          });
          
          episodes.push({
            server_name: "HoaHinh3D",
            server_data: serverItems
          });
        }
      }
      
      // Tải và lưu poster và thumbnail
      console.log('Bắt đầu tải hình ảnh');
      let posterLocalPath = '';
      let thumbLocalPath = '';
      
      if (poster_url) {
        console.log('Tải poster:', poster_url);
        posterLocalPath = await downloadImage(poster_url, 'poster');
        console.log('Đã tải poster:', posterLocalPath);
      }
      
      if (thumb_url) {
        console.log('Tải thumbnail:', thumb_url);
        thumbLocalPath = await downloadImage(thumb_url, 'thumb');
        console.log('Đã tải thumbnail:', thumbLocalPath);
      }
      
      // Tạo object dữ liệu phim
      console.log('Tạo dữ liệu phim');
      const movieData: MovieData = {
        name: name || 'Không có tên',
        origin_name: origin_name || name || 'Không có tên',
        slug,
        poster: posterLocalPath,
        thumb: thumbLocalPath,
        content: content || '',
        type,
        status: 'ongoing',
        thumb_url,
        poster_url: poster_url || '',
        episodes,
        category,
        country,
        year: year.toString(),
        director,
        actor,
        duration,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      console.log('Hoàn thành parse phim:', name);
      return movieData;
    } catch (error) {
      console.error("Lỗi chi tiết khi parse hoathinh3d:", error);
      throw error;
    }
  },

  // Xử lý trang hh3dsub.com
  'hh3dsub.com': async (url: string, html: string) => {
    try {
      console.log('Bắt đầu parse hh3dsub.com');
      let $ = cheerio.load(html);
      
      // Kiểm tra xem đây có phải là trang xem phim trực tiếp không
      const isWatchPage = url.includes('/xem-phim/') || $('.player-wrapper').length > 0;
      console.log('Là trang xem phim:', isWatchPage);
      
      // Nếu là trang xem phim, chuyển về trang chi tiết phim
      if (isWatchPage) {
        // Tìm link về trang chi tiết phim
        let detailUrl = '';
        
        // Thử tìm từ breadcrumb hoặc menu
        $('a').each((i, el) => {
          const href = $(el).attr('href') || '';
          const text = $(el).text().trim();
          
          if ((href.includes('/phim/') && !href.includes('/xem-phim/')) || 
              text.includes('Chi tiết phim') || 
              text.includes('Thông tin phim')) {
            detailUrl = href;
            return false; // break the loop
          }
        });
        
        // Nếu không tìm thấy, tạo URL từ URL hiện tại
        if (!detailUrl) {
          // Chuyển từ /xem-phim/ten-phim.html/1 thành /phim/ten-phim.html
          detailUrl = url.replace('/xem-phim/', '/phim/').split('/').slice(0, -1).join('/');
        }
        
        console.log('Chuyển hướng đến trang chi tiết phim:', detailUrl);
        
        // Nếu có URL chi tiết phim, tải nội dung trang chi tiết
        if (detailUrl) {
          try {
            const detailHtml = await fetchWithFallback(detailUrl);
            console.log(`Đã tải ${detailHtml.length} ký tự HTML từ trang chi tiết phim`);
            
            // Parse lại với HTML mới
            $ = cheerio.load(detailHtml);
            html = detailHtml;
            url = detailUrl;
          } catch (fetchError) {
            console.error('Không thể tải trang chi tiết phim:', fetchError);
            // Tiếp tục với HTML hiện tại
          }
        }
      }
      
      // Trích xuất thông tin cơ bản
      // Thử nhiều selector khác nhau để lấy tên phim
      let name = $('.movie-detail .movie-title h1').text().trim();
      if (!name) {
        name = $('.movie-detail h1').text().trim();
      }
      if (!name) {
        name = $('.movie-title h1').text().trim();
      }
      if (!name) {
        name = $('h1').text().trim();
      }
      if (!name) {
        // Lấy từ tiêu đề trang
        const titleText = $('title').text().trim();
        const titleParts = titleText.split('|');
        if (titleParts.length > 0) {
          name = titleParts[0].trim();
        }
      }
      
      console.log('Tên phim:', name);
      
      // Trích xuất tên gốc
      let origin_name = $('.movie-detail .movie-title h2').text().trim();
      if (!origin_name) {
        origin_name = $('.movie-detail h2').text().trim();
      }
      if (!origin_name) {
        origin_name = $('.movie-title h2').text().trim();
      }
      if (!origin_name) {
        origin_name = $('h2').text().trim();
      }
      
      // Nếu vẫn không tìm thấy, sử dụng tên phim
      if (!origin_name) {
        origin_name = name;
      }
      
      console.log('Tên gốc:', origin_name);
      
      // Trích xuất nội dung
      let content = $('.movie-detail .content').text().trim();
      if (!content) {
        content = $('.movie-detail .description').text().trim();
      }
      if (!content) {
        content = $('.description').text().trim();
      }
      if (!content) {
        content = $('.content').text().trim();
      }
      
      console.log('Nội dung:', content ? content.substring(0, 50) + '...' : 'Không có');
      
      // Trích xuất hình ảnh
      let poster_url = $('.movie-detail .poster img').attr('src') || $('.movie-detail .poster img').attr('data-src');
      if (!poster_url) {
        poster_url = $('.movie-poster img').attr('src') || $('.movie-poster img').attr('data-src');
      }
      if (!poster_url) {
        poster_url = $('.poster img').attr('src') || $('.poster img').attr('data-src');
      }
      if (!poster_url) {
        poster_url = $('img').attr('src');
      }
      
      console.log('Poster URL:', poster_url || 'Không tìm thấy');
      
      const thumb_url = poster_url || '';
      
      // Tạo slug từ URL
      let slug = '';
      const urlParts = url.split('/');
      if (urlParts.length > 0) {
        slug = urlParts[urlParts.length - 1];
        if (slug.includes('.html')) {
          slug = slug.replace('.html', '');
        }
      }
      
      if (!slug) {
        // Nếu không lấy được từ URL, tạo từ tên phim
        slug = name.toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')  // Loại bỏ dấu tiếng Việt
          .replace(/[^\w\s-]/g, '')  // Loại bỏ ký tự đặc biệt
          .replace(/\s+/g, '-')      // Thay thế khoảng trắng bằng dấu gạch ngang
          .replace(/-+/g, '-')       // Loại bỏ nhiều dấu gạch ngang liên tiếp
          .replace(/^-+|-+$/g, '');  // Loại bỏ dấu gạch ngang ở đầu và cuối
      }
      console.log('Slug:', slug);
      
      // Trích xuất các thông tin khác
      let year = 'N/A';
      let duration = 'N/A';
      let director = 'N/A';
      const country: string[] = [];
      const category: string[] = [];
      const actor: string[] = [];

      // Thử nhiều selector cho info
      // 1. InfoList
      $('.InfoList li').each((i, el) => {
        const text = $(el).text().trim();
        if (text.includes('Quốc gia:')) {
          const val = text.replace('Quốc gia:', '').trim();
          val.split(',').forEach(c => { if (c.trim()) country.push(c.trim()); });
        }
        if (text.includes('Thể loại:')) {
          const val = text.replace('Thể loại:', '').trim();
          val.split(',').forEach(c => { if (c.trim()) category.push(c.trim()); });
        }
        if (text.includes('Đạo diễn:')) {
          director = text.replace('Đạo diễn:', '').trim() || 'N/A';
        }
        if (text.includes('Diễn viên:')) {
          const val = text.replace('Diễn viên:', '').trim();
          val.split(',').forEach(a => { if (a.trim()) actor.push(a.trim()); });
        }
        if (text.includes('Năm:') || text.includes('Năm phát hành:')) {
          const yearMatch = text.match(/\d{4}/);
          if (yearMatch) year = yearMatch[0];
        }
        if (text.includes('Thời lượng:')) {
          duration = text.replace('Thời lượng:', '').trim() || 'N/A';
        }
      });
      // 2. Info (dưới poster)
      if (year === 'N/A') {
        const yearText = $('.Info .Date').text().trim();
        const yearMatch = yearText.match(/\d{4}/);
        if (yearMatch) year = yearMatch[0];
      }
      if (duration === 'N/A') {
        const durationText = $('.Info .Time').text().trim();
        if (durationText) duration = durationText;
      }
      // 3. Nếu vẫn thiếu, thử các selector khác
      if (!country.length) {
        const ctry = $('.InfoList li:contains("Quốc gia")').text().replace('Quốc gia:', '').trim();
        if (ctry) ctry.split(',').forEach(c => { if (c.trim()) country.push(c.trim()); });
      }
      if (!category.length) {
        category.push('Hoạt Hình', 'Anime');
      }
      // Normalize nếu rỗng
      if (!country.length) country.push('N/A');
      if (!category.length) category.push('N/A');
      if (!actor.length) actor.push('N/A');
      if (!director) director = 'N/A';
      if (!year) year = 'N/A';
      if (!duration) duration = 'N/A';
      
      // Xác định loại phim (series/single)
      const episodeSelectors = ['.episodes-list', '.list-episodes', '.episodes', '.list-item-episode', '.btn-episode', '.ep-item'];
      let type = 'single';
      
      // Kiểm tra các selector thông thường
      for (const selector of episodeSelectors) {
        if ($(selector).length > 0) {
          type = 'series';
          break;
        }
      }
      
      // Kiểm tra thêm bằng cách tìm các liên kết tập phim
      if (type === 'single') {
        // Nếu URL chứa các từ khóa liên quan đến phim bộ
        if (url.includes('/phim-bo/') || url.includes('/anime/') || url.includes('/hoat-hinh/')) {
          type = 'series';
        }
        
        // Nếu tên phim có từ khóa liên quan đến phim bộ
        if (name.includes('Tập') || name.includes('Season') || name.includes('Phần')) {
          type = 'series';
        }
        
        // Nếu thời lượng có từ khóa liên quan đến phim bộ
        if (duration.includes('tập') || duration.includes('Tập') || duration.includes('Full') || duration.includes('/')) {
          type = 'series';
        }
        
        // Nếu có các liên kết tập phim
        const episodeLinkSelectors = ['a[href*="tap-"]', 'a[href*="episode-"]', 'a[href*="xem-phim"]'];
        for (const selector of episodeLinkSelectors) {
          if ($(selector).length > 0) {
            type = 'series';
            break;
          }
        }
      }
      
      console.log('Loại phim:', type);
      
      // Trích xuất danh sách tập phim
      const episodes: Episode[] = [];
      if (type === 'series') {
        console.log('Trích xuất danh sách tập phim');
        const serverItems: ServerItem[] = [];
        
        // Sử dụng hàm extractEpisodes để lấy danh sách tập phim
        const { episodeItems, maxPage } = await extractEpisodes($, url, 'hh3dsub.com', {
          duration,
          name,
          origin_name
        });
        
        if (episodeItems.length) {
          console.log(`Tổng số tập: ${episodeItems.length} (từ ${maxPage} trang)`);
          serverItems.push({
            server_name: "Máy chủ chính",
            server_data: episodeItems
          });
          
          episodes.push({
            server_name: "HH3DSub",
            server_data: serverItems
          });
        }
      }
      
      // Tải và lưu poster và thumbnail
      console.log('Bắt đầu tải hình ảnh');
      let posterLocalPath = '';
      let thumbLocalPath = '';
      
      if (poster_url) {
        console.log('Tải poster:', poster_url);
        posterLocalPath = await downloadImage(poster_url, 'poster');
        console.log('Đã tải poster:', posterLocalPath);
      }
      
      if (thumb_url) {
        console.log('Tải thumbnail:', thumb_url);
        thumbLocalPath = await downloadImage(thumb_url, 'thumb');
        console.log('Đã tải thumbnail:', thumbLocalPath);
      }
      
      // Tạo object dữ liệu phim
      console.log('Tạo dữ liệu phim');
      const movieData: MovieData = {
        name: name || 'Không có tên',
        origin_name: origin_name || name || 'Không có tên',
        slug,
        poster: posterLocalPath,
        thumb: thumbLocalPath,
        content: content || '',
        type,
        status: 'ongoing',
        thumb_url,
        poster_url: poster_url || '',
        episodes,
        category,
        country,
        year: year.toString(),
        director,
        actor,
        duration,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      console.log('Hoàn thành parse phim:', name);
      return movieData;
    } catch (error) {
      console.error('Lỗi khi parse hh3dsub.com:', error);
      throw error;
    }
  }
};

// Hàm fetch nội dung trang web với khả năng retry và proxy
async function fetchWithFallback(url: string): Promise<string> {
  console.log(`Đang tải nội dung từ URL: ${url}`);
  
  // Danh sách proxy để thử
  const proxies = [
    'https://corsproxy.io/?',
    'https://api.allorigins.win/raw?url=',
    'https://cors-anywhere.herokuapp.com/',
    'https://crossorigin.me/',
    'https://cors-proxy.htmldriven.com/?url='
  ];
  
  // Header cơ bản
  const headers: HeadersInit = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Referer': 'https://www.google.com/',
    'DNT': '1',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
    'Cache-Control': 'max-age=0',
    'TE': 'Trailers'
  };
  
  // Header đặc biệt cho hh3dsub.com
  if (url.includes('hh3dsub.com')) {
    headers['Origin'] = 'https://hh3dsub.com';
    headers['Sec-Fetch-Dest'] = 'document';
    headers['Sec-Fetch-Mode'] = 'navigate';
    headers['Sec-Fetch-Site'] = 'same-origin';
    headers['Sec-Fetch-User'] = '?1';
  }
  
  // Thử tải trực tiếp trước
  try {
    console.log(`Thử tải trực tiếp từ: ${url}`);
    const response = await fetch(url, { headers });
    if (response.ok) {
      const html = await response.text();
      if (html.length > 100) {
        console.log(`Tải thành công: ${html.length} ký tự`);
        return html;
      }
    }
  } catch (error) {
    console.log(`Lỗi khi tải trực tiếp: ${error}`);
  }
  
  // Nếu không thành công, thử qua các proxy
  for (const proxy of proxies) {
    try {
      console.log(`Thử tải qua proxy: ${proxy}`);
      const proxyUrl = `${proxy}${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl, { headers });
      if (response.ok) {
        const html = await response.text();
        if (html.length > 100) {
          console.log(`Tải thành công qua proxy ${proxy}: ${html.length} ký tự`);
          return html;
        }
      }
    } catch (error) {
      console.log(`Lỗi khi tải qua proxy ${proxy}: ${error}`);
    }
  }
  
  // Nếu tất cả đều thất bại, thử với proxy động
  try {
    const workingProxy = await getWorkingProxy();
    console.log(`Thử tải qua proxy động: ${workingProxy}`);
    const proxyUrl = `${workingProxy}${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl, { headers });
    if (response.ok) {
      const html = await response.text();
      if (html.length > 100) {
        console.log(`Tải thành công qua proxy động: ${html.length} ký tự`);
        return html;
      }
    }
  } catch (error) {
    console.log(`Lỗi khi tải qua proxy động: ${error}`);
  }
  
  throw new Error(`Không thể tải nội dung từ ${url} sau khi thử tất cả các phương pháp`);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, html, episodeOptions } = body;
    
    if (!url) {
      return NextResponse.json({ success: false, error: "URL không hợp lệ" }, { status: 400 });
    }
    
    // Chuẩn hóa URL nếu cần
    let normalizedUrl = url;
    if (!url.startsWith('http')) {
      normalizedUrl = `https://${url}`;
    }
    
    // Xác định domain từ URL
    const urlObj = new URL(normalizedUrl);
    const domain = urlObj.hostname.replace('www.', '');
    
    console.log(`Đang xử lý URL: ${normalizedUrl}, domain: ${domain}`);
    console.log('Tùy chọn tập phim:', episodeOptions);
    
    // Xác định loại phim từ URL
    let forcedType = '';
    if (normalizedUrl.includes('/phim-le/') || normalizedUrl.includes('/phim-bo/')) {
      forcedType = normalizedUrl.includes('/phim-le/') ? 'single' : 'series';
      console.log(`Xác định loại phim từ URL: ${forcedType}`);
    }
    
    let htmlContent: string;
    
    // Nếu đã có HTML từ client, sử dụng trực tiếp mà không cần fetch
    if (html) {
      console.log('Sử dụng HTML đã cung cấp, không cần fetch');
      htmlContent = html;
      
      // Xác định domain từ HTML nếu có thể
      const hostMatch = html.match(/<meta\s+property="og:url"\s+content="https?:\/\/([^\/]+)/i);
      if (hostMatch && hostMatch[1]) {
        const detectedDomain = hostMatch[1].replace('www.', '');
        console.log(`Phát hiện domain từ HTML: ${detectedDomain}`);
        
        // Sử dụng domain đã phát hiện nếu có handler cho nó
        if (siteHandlers[detectedDomain]) {
          console.log(`Sử dụng handler cho domain: ${detectedDomain}`);
        }
      }
    } else {
      // Fetch nội dung trang web với retry và fallback
      try {
        htmlContent = await fetchWithFallback(normalizedUrl);
        console.log(`Đã tải ${htmlContent.length} ký tự HTML`);
      } catch (fetchError: any) {
        console.error(`Lỗi khi tải nội dung từ ${normalizedUrl}:`, fetchError);
        return NextResponse.json({ 
          success: false, 
          error: fetchError.message 
        }, { status: 400 });
      }
    }
    
    // Chọn handler cho domain
    const siteHandler = siteHandlers[domain] || findHandlerForHtml(htmlContent, normalizedUrl);
    if (!siteHandler) {
      return NextResponse.json({ 
        success: false, 
        error: `URL không được hỗ trợ hoặc không thể xác định loại trang web. Các trang web hỗ trợ: ${Object.keys(siteHandlers).join(', ')}` 
      }, { status: 400 });
    }
    
    // Sử dụng handler tương ứng để parse
    console.log(`Bắt đầu parse dữ liệu với handler`);
    try {
      const movieData = await siteHandler(normalizedUrl, htmlContent);
      console.log(`Parse thành công: ${movieData.name}`);
      
      // Ghi đè loại phim nếu đã xác định từ URL
      if (forcedType) {
        console.log(`Ghi đè loại phim từ URL: ${forcedType}`);
        movieData.type = forcedType;
      }
      
      // Lọc tập phim theo tùy chọn của người dùng
      if (movieData.episodes && episodeOptions) {
        console.log('Áp dụng lọc tập phim theo tùy chọn người dùng');
        movieData.episodes = filterEpisodes(movieData.episodes, episodeOptions);
      }
      
      // Kết nối tới database
      console.log('Đang kết nối đến database...');
      await connectToDatabase();
      console.log('Kết nối database thành công');
      
      // Kiểm tra xem phim đã tồn tại chưa
      console.log(`Kiểm tra phim tồn tại: ${movieData.slug}`);
      let existingMovie = await Movie.findOne({ slug: movieData.slug });
      let status = '';
      
      if (existingMovie) {
        console.log(`Phim đã tồn tại, cập nhật: ${existingMovie.slug}`);
        // Cập nhật thông tin phim
        Object.assign(existingMovie, movieData);
        await existingMovie.save();
        status = 'updated';
      } else {
        console.log(`Tạo phim mới: ${movieData.slug}`);
        // Tạo phim mới
        existingMovie = new Movie(movieData);
        await existingMovie.save();
        status = 'created';
      }
      
      console.log(`Xử lý thành công: ${status}`);
      return NextResponse.json({ 
        success: true, 
        movie: existingMovie, 
        result: status 
      });
    } catch (parseError: any) {
      console.error(`Lỗi khi parse dữ liệu:`, parseError);
      return NextResponse.json({ 
        success: false, 
        error: `Lỗi khi parse dữ liệu: ${parseError.message}` 
      }, { status: 500 });
    }
    
  } catch (error: any) {
    console.error("Lỗi khi xử lý web-scrape:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || 'Có lỗi xảy ra khi xử lý yêu cầu',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}

// Tìm handler phù hợp dựa trên nội dung HTML và URL
function findHandlerForHtml(html: string, url?: string): ((url: string, html: string) => Promise<MovieData>) | null {
  // Nếu có URL, thử xác định domain từ URL trước
  if (url) {
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname.replace('www.', '');
      
      // Kiểm tra xem domain có trong danh sách handlers không
      for (const key of Object.keys(siteHandlers)) {
        if (domain.includes(key)) {
          console.log(`Xác định handler từ URL: ${key}`);
          return siteHandlers[key];
        }
      }
    } catch (error) {
      console.log('Lỗi khi phân tích URL:', error);
    }
  }
  
  // Kiểm tra các đặc điểm của HTML để xác định nó thuộc trang web nào
  if (html.includes('phimmoiplus.net') || html.includes('class="movie-detail"') && html.includes('class="dp-i-c-poster"')) {
    return siteHandlers['phimmoiplus.net'];
  }
  
  if (html.includes('phimmoi.net') || html.includes('class="movie-title"') && html.includes('class="movie-l-img"')) {
    return siteHandlers['phimmoi.net'];
  }
  
  if (html.includes('dongphim.net') || html.includes('class="dp-main-title"') || html.includes('class="dp-poster"')) {
    return siteHandlers['dongphim.net'];
  }
  
  if (html.includes('hoathinh3d.gg') || html.includes('hoathinh3d') || (html.includes('class="movie-info"') && !html.includes('hh3dsub'))) {
    return siteHandlers['hoathinh3d.gg'];
  }
  
  if (html.includes('hh3dsub.com') || html.includes('hh3dsub') || html.includes('class="movie-detail"') && html.includes('hh3d')) {
    return siteHandlers['hh3dsub.com'];
  }
  
  // Mặc định sử dụng handler dựa trên cấu trúc HTML
  console.log('Không thể xác định loại trang web từ URL, phân tích cấu trúc HTML');
  
  // Kiểm tra cấu trúc HTML để đoán trang web
  if (html.includes('episodes-list') || html.includes('list-episodes')) {
    if (html.includes('hoathinh') || html.includes('anime')) {
      return siteHandlers['hoathinh3d.gg'];
    }
  }
  
  // Mặc định sử dụng phimmoiplus handler nếu không xác định được
  console.log('Không thể xác định loại trang web, sử dụng handler mặc định');
  return siteHandlers['phimmoiplus.net'];
}

export async function GET() {
  return NextResponse.json({ message: "Sử dụng phương thức POST để crawl dữ liệu từ web" });
}

// Hàm lọc danh sách tập phim theo tùy chọn của người dùng
function filterEpisodes(episodes: Episode[], options: any): Episode[] {
  if (!episodes || episodes.length === 0) {
    return episodes;
  }
  
  // Nếu không có tùy chọn hoặc lấy tất cả, trả về danh sách gốc
  if (!options || options.fetchAll) {
    return episodes;
  }
  
  const startEp = options.startEpisode || 1;
  const endEp = options.endEpisode || startEp;
  
  console.log(`Lọc tập phim từ ${startEp} đến ${endEp}`);
  
  // Tạo bản sao của episodes để không ảnh hưởng đến dữ liệu gốc
  return episodes.map(server => {
    // Tạo bản sao của server
    const filteredServer = { ...server };
    
    // Lọc server_data
    filteredServer.server_data = server.server_data.map(serverItem => {
      // Tạo bản sao của serverItem
      const filteredServerItem = { ...serverItem };
      
      // Lọc các tập trong khoảng chỉ định
      filteredServerItem.server_data = serverItem.server_data.filter((ep, index) => {
        const epNumber = parseInt(ep.name.replace(/\D/g, '')) || (index + 1);
        return epNumber >= startEp && epNumber <= endEp;
      });
      
      return filteredServerItem;
    });
    
    return filteredServer;
  });
}

// Hàm trích xuất danh sách tập phim với nhiều phương pháp
async function extractEpisodes(
  $: cheerio.CheerioAPI, 
  url: string, 
  domain: string,
  options?: {
    duration?: string;
    name?: string;
    origin_name?: string;
  }
): Promise<{ episodeItems: EpisodeItem[], maxPage: number }> {
  console.log('Bắt đầu trích xuất danh sách tập phim');
  const episodeItems: EpisodeItem[] = [];
  let maxPage = 1;
  
  // Thử nhiều selector khác nhau
  const episodeSelectors = [
    '.episodes-list a', 
    '.list-episodes a', 
    '.episodes a', 
    '.episode-list a', 
    '.episode a',
    'a.episode',
    '.ep-item',
    '.btn-episode',
    '.list-server a',
    '.server-item a',
    '.list-item-episode a',
    'a[href*="tap-"]',
    'a[href*="episode-"]',
    'a[href*="xem-phim"]',
    '.episode-item a',
    '.btn-play',
    '.btn-watch'
  ];
  
  // Kiểm tra xem có phân trang không
  const paginationSelectors = [
    '.pagination a',
    '.pagination li',
    '.page-numbers a',
    '.pages a',
    '.paging a',
    'a.page-link',
    '.page-item',
    '.paginator a',
    '.paginator li'
  ];
  
  // Tìm số trang tối đa
  for (const selector of paginationSelectors) {
    $(selector).each((i, el) => {
      const pageText = $(el).text().trim();
      const pageNum = parseInt(pageText);
      if (!isNaN(pageNum) && pageNum > maxPage) {
        maxPage = pageNum;
      }
      
      // Kiểm tra cả href nếu có
      const href = $(el).attr('href');
      if (href) {
        // Kiểm tra URL có chứa số trang không
        const pageMatch = href.match(/\/page\/(\d+)/);
        if (pageMatch && pageMatch[1]) {
          const pageFromUrl = parseInt(pageMatch[1]);
          if (!isNaN(pageFromUrl) && pageFromUrl > maxPage) {
            maxPage = pageFromUrl;
          }
        }
        
        // Kiểm tra URL có chứa tham số page không
        const queryMatch = href.match(/[?&]page=(\d+)/);
        if (queryMatch && queryMatch[1]) {
          const pageFromQuery = parseInt(queryMatch[1]);
          if (!isNaN(pageFromQuery) && pageFromQuery > maxPage) {
            maxPage = pageFromQuery;
          }
        }
      }
    });
    
    if (maxPage > 1) {
      break;
    }
  }
  
  console.log(`Phát hiện ${maxPage} trang danh sách tập phim`);
  
  // Trích xuất tập phim từ trang hiện tại
  let foundEpisodes = false;
  
  // Phương pháp 1: Sử dụng các selector thông thường
  for (const selector of episodeSelectors) {
    $(selector).each((i, el) => {
      const epName = $(el).text().trim();
      let link = $(el).attr('href') || '';
      
      // Nếu link không bắt đầu bằng http, thêm domain vào
      if (link && !link.startsWith('http')) {
        // Lấy domain từ URL gốc
        const urlObj = new URL(url);
        const baseDomain = `${urlObj.protocol}//${urlObj.hostname}`;
        
        // Nếu link bắt đầu bằng /, thêm domain
        if (link.startsWith('/')) {
          link = `${baseDomain}${link}`;
        } else {
          // Nếu không, thêm cả đường dẫn
          const pathParts = urlObj.pathname.split('/');
          const basePath = pathParts.slice(0, -1).join('/');
          link = `${baseDomain}${basePath}/${link}`;
        }
      }
      
      // Tạo tên tập nếu không có
      let episodeName = epName;
      if (!episodeName || episodeName === '') {
        // Thử lấy số tập từ URL
        const epMatch = link.match(/tap-(\d+)/i) || link.match(/episode-(\d+)/i);
        if (epMatch && epMatch[1]) {
          episodeName = `Tập ${epMatch[1]}`;
        } else {
          episodeName = `Tập ${i+1}`;
        }
      }
      
      if (link) {
        console.log(`Tập ${i+1}: ${episodeName}, link: ${link}`);
        
        episodeItems.push({
          name: episodeName,
          slug: episodeName,
          filename: link,
          link_embed: link,
          link_m3u8: link
        });
        
        foundEpisodes = true;
      }
    });
    
    if (foundEpisodes) {
      break; // Nếu đã tìm thấy các tập, không cần thử selector khác
    }
  }
  
  // Phương pháp 2: Nếu không tìm thấy tập nào, tạo danh sách tập dựa trên thông tin phim
  if (!foundEpisodes && domain.includes('hh3dsub.com')) {
    console.log('Không tìm thấy tập phim, tạo danh sách tập tự động');
    
    // Tìm thông tin số tập từ nội dung hoặc tiêu đề
    let numEpisodes = 0;
    
    // Lấy thông tin thời lượng và tên từ trang
    const durationText = options?.duration || 
                         $('.InfoList li:contains("Thời lượng")').text().trim() || 
                         $('.Info .Time').text().trim() || 
                         'N/A';
    
    const nameText = options?.name || 
                     $('.movie-title h1').text().trim() || 
                     $('h1').text().trim() || 
                     '';
    
    const originNameText = options?.origin_name || 
                           $('.movie-title h2').text().trim() || 
                           $('h2').text().trim() || 
                           '';
    
    // Kiểm tra từ thời lượng (ví dụ: "24/24 tập")
    const durationMatch = durationText.match(/(\d+)\/(\d+)/);
    if (durationMatch && durationMatch[2]) {
      numEpisodes = parseInt(durationMatch[2]);
    }
    
    // Nếu không tìm thấy từ thời lượng, thử tìm từ tên phim
    if (numEpisodes === 0) {
      const nameMatch = nameText.match(/(\d+)\s*tập/i) || originNameText.match(/(\d+)\s*tập/i);
      if (nameMatch && nameMatch[1]) {
        numEpisodes = parseInt(nameMatch[1]);
      }
    }
    
    // Nếu vẫn không tìm thấy, mặc định là 12 tập (số tập phổ biến cho anime)
    if (numEpisodes === 0) {
      numEpisodes = 12;
    }
    
    // Tạo URL cơ bản cho tập phim
    const urlObj = new URL(url);
    const basePath = url.replace(/\.html$/, '');
    
    // Tạo danh sách tập
    for (let i = 1; i <= numEpisodes; i++) {
      const episodeName = `Tập ${i}`;
      const episodeUrl = `${basePath}/tap-${i}.html`;
      
      console.log(`Tạo tự động - ${episodeName}: ${episodeUrl}`);
      
      episodeItems.push({
        name: episodeName,
        slug: episodeName,
        filename: episodeUrl,
        link_embed: episodeUrl,
        link_m3u8: episodeUrl
      });
    }
    
    foundEpisodes = true;
  }
  
  // Nếu có nhiều trang và cần tải thêm
  if (maxPage > 1) {
    console.log(`Cần tải thêm ${maxPage-1} trang để lấy đủ tập phim`);
    
    // Xác định URL gốc để tạo URL phân trang
    const baseUrl = new URL(url);
    const pathParts = baseUrl.pathname.split('/');
    
    // Tải thêm trang phân trang
    for (let page = 2; page <= maxPage; page++) {
      try {
        // Tạo URL cho trang tiếp theo dựa vào domain
        let pageUrl = '';
        
        // Xác định định dạng URL phân trang dựa vào domain
        if (domain.includes('hh3dsub.com')) {
          // hh3dsub.com dùng ?page=X
          pageUrl = `${url}${url.includes('?') ? '&' : '?'}page=${page}`;
        } else if (domain.includes('hoathinh3d.gg')) {
          // hoathinh3d.gg dùng /page/X
          if (url.endsWith('/')) {
            pageUrl = `${url}page/${page}`;
          } else {
            pageUrl = `${url}/page/${page}`;
          }
        } else {
          // Mặc định thêm page vào cuối
          if (url.endsWith('/')) {
            pageUrl = `${url}page/${page}`;
          } else {
            pageUrl = `${url}/page/${page}`;
          }
        }
        
        console.log(`Tải trang ${page}/${maxPage}: ${pageUrl}`);
        const pageHtml = await fetchWithFallback(pageUrl);
        const $page = cheerio.load(pageHtml);
        
        // Trích xuất tập phim từ trang phân trang
        let foundInPage = false;
        for (const selector of episodeSelectors) {
          $page(selector).each((i, el) => {
            const epName = $page(el).text().trim();
            const link = $page(el).attr('href') || '';
            
            if (epName && link) {
              // Kiểm tra trùng lặp
              const isDuplicate = episodeItems.some(item => 
                item.name === epName || item.filename === link
              );
              
              if (!isDuplicate) {
                console.log(`Trang ${page} - Tập: ${epName}, link: ${link}`);
                
                episodeItems.push({
                  name: epName,
                  slug: epName,
                  filename: link,
                  link_embed: link,
                  link_m3u8: link
                });
                
                foundInPage = true;
              }
            }
          });
          
          if (foundInPage) {
            break;
          }
        }
      } catch (error) {
        console.error(`Lỗi khi tải trang ${page}:`, error);
      }
    }
  }
  
  // Sắp xếp lại các tập theo thứ tự tăng dần
  episodeItems.sort((a, b) => {
    const numA = parseInt(a.name.replace(/\D/g, '')) || 0;
    const numB = parseInt(b.name.replace(/\D/g, '')) || 0;
    return numA - numB;
  });
  
  // Loại bỏ các tập trùng lặp
  const uniqueEpisodes: EpisodeItem[] = [];
  const seenEpisodes = new Set<string>();
  
  for (const ep of episodeItems) {
    // Tạo key duy nhất cho mỗi tập
    const epKey = `${ep.name}-${ep.filename}`;
    
    if (!seenEpisodes.has(epKey)) {
      seenEpisodes.add(epKey);
      uniqueEpisodes.push(ep);
    }
  }
  
  console.log(`Tổng số tập đã trích xuất (sau khi loại bỏ trùng lặp): ${uniqueEpisodes.length}`);
  return { episodeItems: uniqueEpisodes, maxPage };
} 