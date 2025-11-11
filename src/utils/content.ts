import type { ContentData, ContentItem } from '../types/content';

let contentData: ContentData | null = null;

export async function getContentData(baseUrl?: string): Promise<ContentData> {
  if (contentData) return contentData;

  try {
    let dataUrl: string;
    if (baseUrl) {
      dataUrl = new URL('/rus.json', baseUrl).toString();
    } else {
      const fs = await import('node:fs/promises');
      const path = await import('node:path');
      const filePath = path.join(process.cwd(), 'rus.json');
      const fileContent = await fs.readFile(filePath, 'utf-8');
      const rawData = JSON.parse(fileContent);
      // Извлекаем только serials и movies из структуры rus.json
      contentData = {
        serials: rawData.serials || [],
        movies: rawData.movies || []
      };
      return contentData!;
    }

    const response = await fetch(dataUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const rawData = await response.json();
    // Извлекаем только serials и movies из структуры rus.json
    contentData = {
      serials: rawData.serials || [],
      movies: rawData.movies || []
    };
    return contentData!;
  } catch (error) {
    console.error('Error loading content data:', error);
    return { serials: [], movies: [] };
  }
}

export function getAllContent(data: ContentData): ContentItem[] {
  return [...data.serials, ...data.movies];
}

export function parseRating(rating: string): number {
  // Поддержка как запятой, так и точки в рейтингах
  return parseFloat(rating.replace(',', '.'));
}

export function getPopularSerials(data: ContentData, limit: number = 6): ContentItem[] {
  return [...data.serials]
    .sort((a, b) => parseRating(b.kp_rating) - parseRating(a.kp_rating))
    .slice(0, limit);
}

export function getBestMovies(data: ContentData, limit: number = 6): ContentItem[] {
  return [...data.movies]
    .sort((a, b) => parseRating(b.kp_rating) - parseRating(a.kp_rating))
    .slice(0, limit);
}

export function getContentByType(data: ContentData, type: 'serial' | 'movie'): ContentItem[] {
  return type === 'serial' ? data.serials : data.movies;
}

export function searchContent(data: ContentData, query: string): ContentItem[] {
  const allContent = getAllContent(data);
  const searchTerm = query.toLowerCase().trim();
  
  if (!searchTerm) return allContent;
  
  return allContent.filter(item => {
    const title = 'name' in item ? item.name : item.ru_title;
    const originalTitle = 'ename' in item ? item.ename : item.origin_title;
    
    return title.toLowerCase().includes(searchTerm) || 
           originalTitle.toLowerCase().includes(searchTerm);
  });
}

export function filterContentByRating(content: ContentItem[], minRating: number): ContentItem[] {
  return content.filter(item => parseRating(item.kp_rating) >= minRating);
}

export function getSlugFromUrl(url: string): string {
  return url.replace(/^\/(?:show|movie)\//, '').replace(/\/$/, '');
}

export function findContentBySlug(data: ContentData, slug: string, type: 'serial' | 'movie'): ContentItem | undefined {
  const items = type === 'serial' ? data.serials : data.movies;
  return items.find(item => getSlugFromUrl(item.url) === slug);
}

export function getSimilarContent(data: ContentData, currentItem: ContentItem, limit: number = 4): ContentItem[] {
  const allContent = getAllContent(data).filter(item => item.url !== currentItem.url);
  const currentRating = parseRating(currentItem.kp_rating);
  
  // Сортируем по близости рейтинга (±0.5)
  const similar = allContent
    .map(item => ({
      ...item,
      ratingDiff: Math.abs(parseRating(item.kp_rating) - currentRating)
    }))
    .filter(item => item.ratingDiff <= 0.5)
    .sort((a, b) => a.ratingDiff - b.ratingDiff)
    .slice(0, limit);
  
  // Если похожих по рейтингу мало, добавляем случайные
  if (similar.length < limit) {
    const remaining = allContent
      .filter(item => !similar.find(s => s.url === item.url))
      .sort(() => Math.random() - 0.5)
      .slice(0, limit - similar.length);
    
    similar.push(...remaining);
  }
  
  return similar;
}

export function getContentTitle(item: ContentItem): string {
  return 'name' in item ? item.name : item.ru_title;
}

export function getContentOriginalTitle(item: ContentItem): string {
  return 'ename' in item ? item.ename : item.origin_title;
}

export function getContentDescription(item: ContentItem): string {
  return 'about' in item ? item.about : item.overview;
}

export function getContentTypeLabel(type: 'serial' | 'movie'): string {
  return type === 'serial' ? 'Сериал' : 'Фильм';
}

export function formatRating(rating: string): string {
  const num = parseRating(rating);
  return num.toFixed(1);
}

export function getKinopoiskUrl(kp_id: string): string {
  return `https://www.kinopoisk.ru/film/${kp_id}/`;
}

export function getImdbUrl(imdb_id: string): string {
  return `https://www.imdb.com/title/${imdb_id}/`;
}

export function getSeriesLabUrl(url: string): string {
  return `https://serieslab.ru${url}`;
}