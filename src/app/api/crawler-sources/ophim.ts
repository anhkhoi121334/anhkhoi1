import axios from "axios";

export async function crawlOphimList(page = 1) {
  const res = await axios.get(`https://ophim1.com/danh-sach/phim-moi-cap-nhat?page=${page}`);
  return res.data.items;
}

export async function crawlOphimDetail(slug: string) {
  const res = await axios.get(`https://ophim1.com/phim/${slug}`);
  return {
    ...res.data.movie,
    episodes: res.data.episodes,
    created_at: new Date(),
    updated_at: new Date(),
  };
} 