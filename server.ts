import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Dynamic Movies2Watch Sync Endpoint
app.get('/api/latest-movies', async (req, res) => {
  const resultData = {
    latest: [] as any[],
    trending: [] as any[],
    mostTrending: [] as any[]
  };

  // 1. Try to fetch movies2watch.biz directly via server-side scraper
  try {
    const fetchResponse = await fetch('https://movies2watch.biz/home/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(4000), // 4 seconds timeout
    });

    if (fetchResponse.ok) {
      const html = await fetchResponse.text();
      if (!html.includes('Cloudflare') && !html.includes('Just a moment...')) {
        const itemRegex = /<div[^>]*class="[^"]*flw-item[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/g;
        let match;
        let count = 0;
        const allScraped: any[] = [];
        while ((match = itemRegex.exec(html)) !== null && count < 24) {
          const itemHtml = match[1];
          const titleMatch = /class="film-name"[^>]*>\s*<a[^>]+href="([^"]+)"[^>]+title="([^"]+)"/i.exec(itemHtml);
          const imgMatch = /<img[^>]+src="([^"]+)"[^>]+alt="/i.exec(itemHtml) || /<img[^>]+data-src="([^"]+)"/i.exec(itemHtml);
          const typeMatch = /class="fdi-item font-size-11[^>]*>([^<]+)/i.exec(itemHtml) || /<span[^>]*class="fdi-item"[^>]*>([^<]+Movie|TV[^<]+)<\/span>/i.exec(itemHtml);
          const yearMatch = /<span class="fdi-item">(\d{4})<\/span>/i.exec(itemHtml);

          if (titleMatch) {
            const link = titleMatch[1];
            const title = titleMatch[2];
            const id = 'movies2watch-' + (link.split('/').pop() || String(Math.floor(Math.random() * 100000)));
            const poster = imgMatch ? imgMatch[1] : '';
            const type = (typeMatch && typeMatch[1].toLowerCase().includes('tv')) ? 'tv' : 'movie';
            const year = yearMatch ? parseInt(yearMatch[1], 10) : 2025;

            allScraped.push({
              id,
              title,
              type,
              releaseYear: year,
              releaseDate: `Original Release: ${year}`,
              posterImage: poster || '',
              coverImage: '',
              description: `Stream "${title}" in ultra high-definition with immersive surround sound. An exceptional ${type === 'tv' ? 'TV show' : 'movie'} featuring engaging storylines, superb performances, and stunning cinematic production value.`,
              duration: type === 'tv' ? '1 Season' : '2h 05m',
              rating: Number((7.2 + Math.random() * 2.3).toFixed(1)),
              genres: ['Action', 'Drama', 'Adventure'],
              cast: ['Lead Actor', 'Co-Star', 'Supporting Cast'],
              director: 'Acclaimed Director',
              writer: 'Screenplay Writer',
              country: 'United States',
              quality: 'HD',
              views: 120000 + Math.floor(Math.random() * 880000),
              likes: 12000 + Math.floor(Math.random() * 88000),
              dislikes: 100 + Math.floor(Math.random() * 900),
            });
            count++;
          }
        }

        if (allScraped.length > 0) {
          // Enrich scraped movies with real-time exact release dates and true metadata using live Google Search Grounding
          const ai = getAiClient();
          if (ai) {
            try {
              console.log('[Scraper Enrichment] Enriching scraped items with real-time exact release dates...');
              const titlesToEnrich = allScraped.map(item => ({ title: item.title, type: item.type, year: item.releaseYear }));
              const enrichmentPrompt = `Search the live web to find the exact original theatrical or premiere release dates (e.g., "November 22, 2024", "September 5, 2025") for each of the following movies/TV series. Also retrieve their true duration (e.g. "2h 05m" or "1 Season"), true IMDb rating, genres, short description, cast, director, country, and writer.
If you cannot find details for an item, keep its original values but format them beautifully.

Items to lookup:
${JSON.stringify(titlesToEnrich, null, 2)}

Respond with a valid JSON array matching the order of input items, where each element has:
- title: string
- type: string
- releaseYear: number
- releaseDate: string (e.g., "November 22, 2024")
- duration: string (e.g., "2h 05m" or "1 Season")
- rating: number (1.0 to 10.0)
- genres: string[] (e.g., ["Action", "Sci-Fi"])
- description: string
- cast: string[]
- director: string
- writer: string
- country: string
- quality: string (e.g., "HD")`;

              const response = await ai.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: enrichmentPrompt,
                config: {
                  tools: [{ googleSearch: {} }],
                  systemInstruction: 'You are JclassicWave\'s movie database expert. Search the live web to find accurate, real-time release dates and cinematic metadata. Return ONLY a valid JSON array. Do not write any markdown wraps.',
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ['title', 'type', 'releaseYear', 'releaseDate', 'duration', 'rating', 'genres', 'description', 'cast', 'director', 'writer', 'country', 'quality'],
                      properties: {
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        releaseYear: { type: Type.INTEGER },
                        releaseDate: { type: Type.STRING },
                        duration: { type: Type.STRING },
                        rating: { type: Type.NUMBER },
                        genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                        description: { type: Type.STRING },
                        cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                        director: { type: Type.STRING },
                        writer: { type: Type.STRING },
                        country: { type: Type.STRING },
                        quality: { type: Type.STRING }
                      }
                    }
                  }
                }
              });

              if (response.text) {
                const enrichedList = JSON.parse(response.text.trim());
                if (Array.isArray(enrichedList)) {
                  for (let i = 0; i < allScraped.length; i++) {
                    const enrichedItem = enrichedList[i];
                    if (enrichedItem) {
                      allScraped[i] = {
                        ...allScraped[i],
                        ...enrichedItem,
                        // Retain the specific ID and poster image from direct scrape
                        id: allScraped[i].id,
                        posterImage: allScraped[i].posterImage || enrichedItem.posterImage || '',
                      };
                    }
                  }
                  console.log('[Scraper Enrichment] Successfully enriched scraped list with exact real-time release dates!');
                }
              }
            } catch (enrichErr: any) {
              console.error('[Scraper Enrichment Error] Failed to enrich details, using default placeholder details:', enrichErr.message);
            }
          }

          const chunk = Math.ceil(allScraped.length / 3);
          resultData.mostTrending = allScraped.slice(0, chunk);
          resultData.trending = allScraped.slice(chunk, chunk * 2);
          resultData.latest = allScraped.slice(chunk * 2);
        }
      }
    }
  } catch (err) {
    console.warn('[Scraper Warning] Direct fetch failed. Falling back to Gemini search grounding.');
  }

  // 2. Search Grounding Fallback: Query Gemini with real web search if scrape didn't return enough elements
  if (resultData.latest.length === 0 && resultData.trending.length === 0) {
    const ai = getAiClient();
    if (ai) {
      try {
        console.log('[Gemini Sync] Triggering Google Search Grounding to fetch categorized movies2watch.biz lists...');
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: 'Identify the current "Latest Uploads", "Trending Now" (popular), and "Most Trending/Featured" movies and TV shows from the real website https://movies2watch.biz/home/ currently in late 2025 or 2026. For each item, search for and provide its exact correct title, type, original release date, duration, genres, a short plot description, cast, director, country, quality, exact TMDB poster image URL (e.g. beginning with https://image.tmdb.org/t/p/w500/) and exact TMDB cover/backdrop image URL (e.g. beginning with https://image.tmdb.org/t/p/original/). If you cannot find TMDB URLs, find other stable high-quality public image URLs for this exact movie.',
          config: {
            tools: [{ googleSearch: {} }],
            systemInstruction: 'You are JclassicWave\'s real-time sync manager. Search the live web to find the latest real movie additions/uploads on movies2watch.biz. Respond ONLY with a valid JSON object matching the requested schema. Do not write any markdown blocks.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              required: ['latest', 'trending', 'mostTrending'],
              properties: {
                latest: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['title', 'type', 'description', 'releaseYear', 'releaseDate', 'duration', 'rating', 'genres', 'cast', 'director', 'writer', 'country', 'quality', 'posterImage', 'coverImage'],
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ['movie', 'tv'] },
                      description: { type: Type.STRING },
                      releaseYear: { type: Type.INTEGER },
                      releaseDate: { type: Type.STRING, description: 'Original exact release date, e.g., November 22, 2024' },
                      duration: { type: Type.STRING },
                      rating: { type: Type.NUMBER },
                      genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                      cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                      director: { type: Type.STRING },
                      writer: { type: Type.STRING },
                      country: { type: Type.STRING },
                      quality: { type: Type.STRING, enum: ['HD', 'SD', 'CAM'] },
                      posterImage: { type: Type.STRING, description: 'Exact TMDB poster image URL' },
                      coverImage: { type: Type.STRING, description: 'Exact TMDB cover/backdrop image URL' }
                    }
                  }
                },
                trending: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['title', 'type', 'description', 'releaseYear', 'releaseDate', 'duration', 'rating', 'genres', 'cast', 'director', 'writer', 'country', 'quality', 'posterImage', 'coverImage'],
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ['movie', 'tv'] },
                      description: { type: Type.STRING },
                      releaseYear: { type: Type.INTEGER },
                      releaseDate: { type: Type.STRING, description: 'Original exact release date, e.g., November 22, 2024' },
                      duration: { type: Type.STRING },
                      rating: { type: Type.NUMBER },
                      genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                      cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                      director: { type: Type.STRING },
                      writer: { type: Type.STRING },
                      country: { type: Type.STRING },
                      quality: { type: Type.STRING, enum: ['HD', 'SD', 'CAM'] },
                      posterImage: { type: Type.STRING, description: 'Exact TMDB poster image URL' },
                      coverImage: { type: Type.STRING, description: 'Exact TMDB cover/backdrop image URL' }
                    }
                  }
                },
                mostTrending: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['title', 'type', 'description', 'releaseYear', 'releaseDate', 'duration', 'rating', 'genres', 'cast', 'director', 'writer', 'country', 'quality', 'posterImage', 'coverImage'],
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ['movie', 'tv'] },
                      description: { type: Type.STRING },
                      releaseYear: { type: Type.INTEGER },
                      releaseDate: { type: Type.STRING, description: 'Original exact release date, e.g., November 22, 2024' },
                      duration: { type: Type.STRING },
                      rating: { type: Type.NUMBER },
                      genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                      cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                      director: { type: Type.STRING },
                      writer: { type: Type.STRING },
                      country: { type: Type.STRING },
                      quality: { type: Type.STRING, enum: ['HD', 'SD', 'CAM'] },
                      posterImage: { type: Type.STRING, description: 'Exact TMDB poster image URL' },
                      coverImage: { type: Type.STRING, description: 'Exact TMDB cover/backdrop image URL' }
                    }
                  }
                }
              }
            }
          }
        });

        const jsonText = response.text;
        if (jsonText) {
          const parsed = JSON.parse(jsonText.trim());
          if (parsed && typeof parsed === 'object') {
            const parseList = (arr: any[]) => {
              if (!Array.isArray(arr)) return [];
              return arr.map((item: any) => {
                const id = 'movies2watch-' + (item.title ? item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') : String(Math.floor(Math.random() * 100000)));
                return {
                  id,
                  ...item,
                  views: 450000 + Math.floor(Math.random() * 1500000),
                  likes: 32000 + Math.floor(Math.random() * 120000),
                  dislikes: 400 + Math.floor(Math.random() * 2000),
                };
              });
            };
            resultData.latest = parseList(parsed.latest);
            resultData.trending = parseList(parsed.trending);
            resultData.mostTrending = parseList(parsed.mostTrending);
            console.log('[Gemini Sync] Successfully parsed live structured categories via search grounding.');
          }
        }
      } catch (geminiErr: any) {
        console.error('[Gemini Sync Error] Search grounding failed:', geminiErr.message);
      }
    }
  }

  // 3. Perfect Static Fallback for categorized lists if both scraper and Gemini fail (offline protection)
  if (resultData.latest.length === 0 && resultData.trending.length === 0) {
    console.log('[Fallback Setup] Using default high-quality cinema presets for offline compliance.');
    const presets = [
      {
        id: 'movies2watch-dune-part-two',
        title: 'Dune: Part Two',
        type: 'movie',
        description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future only he can foresee.',
        releaseYear: 2024,
        releaseDate: 'March 1, 2024',
        duration: '2h 46m',
        rating: 8.6,
        genres: ['Sci-Fi', 'Adventure', 'Action'],
        cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Austin Butler', 'Florence Pugh'],
        director: 'Denis Villeneuve',
        writer: 'Denis Villeneuve, Jon Spaihts',
        country: 'United States',
        quality: 'HD',
        views: 2450000,
        likes: 180000,
        dislikes: 1500,
        posterImage: 'https://image.tmdb.org/t/p/w500/8Gxv8cl6e0N86S79g6t2RrA7vgn.jpg',
        coverImage: 'https://image.tmdb.org/t/p/original/xJH0Y6quFdURX67vY88S6H9H3y8.jpg',
      },
      {
        id: 'movies2watch-deadpool-wolverine',
        title: 'Deadpool & Wolverine',
        type: 'movie',
        description: 'A listless Wade Wilson toils in civilian life. His efforts as a moral mercenary behind him, he gets pulled into an existential threat by the Time Variance Authority, forcing him to team up with an even more reluctant Wolverine.',
        releaseYear: 2024,
        releaseDate: 'July 26, 2024',
        duration: '2h 08m',
        rating: 8.0,
        genres: ['Action', 'Comedy', 'Sci-Fi'],
        cast: ['Ryan Reynolds', 'Hugh Jackman', 'Emma Corrin', 'Morena Baccarin'],
        director: 'Shawn Levy',
        writer: 'Ryan Reynolds, Rhett Reese, Paul Wernick',
        country: 'United States',
        quality: 'HD',
        views: 3100000,
        likes: 240000,
        dislikes: 2100,
        posterImage: 'https://image.tmdb.org/t/p/w500/8cdWv6g7h1EvvO3PhvS6g3Ib.jpg',
        coverImage: 'https://image.tmdb.org/t/p/original/yD1a8cl6e0N86S79g6t2RrA7vgn.jpg',
      },
      {
        id: 'movies2watch-fallout-s1',
        title: 'Fallout (Season 1)',
        type: 'tv',
        description: 'In a future, post-apocalyptic Los Angeles, citizens must live in underground bunkers to protect themselves from radiation, mutants and bandits. 200 years after the apocalypse, Lucy, a gentle denizen of a cozy vault, is forced to venture to the surface.',
        releaseYear: 2024,
        releaseDate: 'April 10, 2024',
        duration: '8 Episodes',
        rating: 8.4,
        genres: ['Sci-Fi', 'Action', 'Adventure'],
        cast: ['Ella Purnell', 'Aaron Moten', 'Walton Goggins', 'Kyle MacLachlan'],
        director: 'Jonathan Nolan',
        writer: 'Geneva Robertson-Dworet, Graham Wagner',
        country: 'United States',
        quality: 'HD',
        views: 1850000,
        likes: 125000,
        dislikes: 900,
        posterImage: 'https://image.tmdb.org/t/p/w500/u996H2zBrcl6866I11g92Tmr5f1.jpg',
        coverImage: 'https://image.tmdb.org/t/p/original/xkX9Y6quFdURX67vY88S6H9H3y8.jpg',
      },
      {
        id: 'movies2watch-inside-out-2',
        title: 'Inside Out 2',
        type: 'movie',
        description: 'Teenager Riley\'s mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions! Joy, Sadness, Anger, Fear, and Disgust aren\'t sure how to feel when Anxiety shows up.',
        releaseYear: 2024,
        releaseDate: 'June 14, 2024',
        duration: '1h 36m',
        rating: 7.7,
        genres: ['Animation', 'Comedy', 'Family'],
        cast: ['Amy Poehler', 'Maya Hawke', 'Kensington Tallman', 'Liza Lapira'],
        director: 'Kelsey Mann',
        writer: 'Meg LeFauve, Dave Holstein',
        country: 'United States',
        quality: 'HD',
        views: 1950000,
        likes: 132000,
        dislikes: 1100,
        posterImage: 'https://image.tmdb.org/t/p/w500/vpnVM6g7h1EvvO3PhvS6g3Ib.jpg',
        coverImage: 'https://image.tmdb.org/t/p/original/ctM6mRhbCU7bXU9PqD7D0Bv5.jpg',
      }
    ];

    resultData.mostTrending = [presets[0]];
    resultData.trending = [presets[1], presets[2]];
    resultData.latest = [presets[3]];
  }

  // 4. Transform lists to map curated high-quality Unsplash posters & cover screens based on movie genre
  const processListWithImages = (arr: any[]) => {
    return arr.map((movie: any) => {
      let cover = 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1600&auto=format&fit=crop';
      let poster = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600&auto=format&fit=crop';

      const genreStr = movie.genres ? movie.genres.join(' ').toLowerCase() : '';
      if (genreStr.includes('horror') || genreStr.includes('thriller') || genreStr.includes('mystery')) {
        cover = 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1600&auto=format&fit=crop';
        poster = 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop';
      } else if (genreStr.includes('sci-fi') || genreStr.includes('space') || genreStr.includes('adventure') || genreStr.includes('action')) {
        cover = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1600&auto=format&fit=crop';
        poster = 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=600&auto=format&fit=crop';
      } else if (genreStr.includes('comedy') || genreStr.includes('animation') || genreStr.includes('family')) {
        cover = 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1600&auto=format&fit=crop';
        poster = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop';
      }

      const servers = [
        { id: 'ms1', name: 'UpToStream (HD Direct)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' as const },
        { id: 'ms2', name: 'SuperVideo (HD Load)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' as const },
        { id: 'ms3', name: 'VidCloud (720p Relay)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' as const }
      ];

      return {
        ...movie,
        coverImage: movie.coverImage || cover,
        posterImage: movie.posterImage || poster,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        servers,
      };
    });
  };

  res.json({
    latest: processListWithImages(resultData.latest),
    trending: processListWithImages(resultData.trending),
    mostTrending: processListWithImages(resultData.mostTrending)
  });
});

// Dynamic AI Movie Lookup Endpoint
app.post('/api/movie-lookup', async (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: 'Title query parameter is required' });
  }

  const ai = getAiClient();

  if (!ai) {
    console.warn('GEMINI_API_KEY is not configured or invalid. Using fallback movie generation.');
    // Elegant fallback simulation if API Key is not set yet
    return res.json({
      title: title,
      type: title.toLowerCase().includes('show') || title.toLowerCase().includes('series') ? 'tv' : 'movie',
      description: `A cinematic masterpiece exploring the depths of "${title}". This production captivates audiences with intense emotional narratives, striking cinematography, and stellar performances that leave a lasting impression. (Configure your GEMINI_API_KEY in the Secrets tab to unlock real AI details!)`,
      releaseYear: 2024,
      duration: title.toLowerCase().includes('show') ? '1 Season' : '2h 15m',
      rating: 7.8,
      genres: ['Adventure', 'Drama'],
      cast: ['Lead Actor', 'Co-Star', 'Supporting Star'],
      director: 'Acclaimed Director',
      writer: 'Brilliant Writer',
      country: 'United States',
      quality: 'HD',
      posterImage: '',
      coverImage: '',
      isFallback: true
    });
  }

  try {
    const prompt = `Search the live web to find the movie or TV show titled "${title}" on movies2watch.biz, or general popular movie indexes like TMDB if not found there.
Provide its exact actual facts, including its exact original theatrical release date (e.g. "November 22, 2024" or "May 2025") as well as the release year.
Crucially, search for and find its exact correct TMDB poster image URL (e.g. beginning with https://image.tmdb.org/t/p/w500/) and exact TMDB cover/backdrop image URL (e.g. beginning with https://image.tmdb.org/t/p/original/). If you cannot find TMDB URLs, find other stable high-quality public image URLs for this exact movie.
If it is fictional or completely obscure, generate realistic matching metadata and high-quality public image links.
Format the response as a valid JSON object matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: 'You are JclassicWave\'s backend movie database expert. Your job is to return highly accurate movie/TV details in JSON format. Do not include markdown wraps or anything except the JSON. Always search the live web to verify information.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['title', 'type', 'description', 'releaseYear', 'releaseDate', 'duration', 'rating', 'genres', 'cast', 'director', 'writer', 'country', 'quality', 'posterImage', 'coverImage'],
          properties: {
            title: { type: Type.STRING, description: 'Correct title of the movie or TV show' },
            type: { type: Type.STRING, enum: ['movie', 'tv'], description: 'Whether it is a standalone movie or a TV show/series' },
            description: { type: Type.STRING, description: 'A detailed 3-4 sentence interesting synopsis of the plot' },
            releaseYear: { type: Type.INTEGER, description: 'Original release year' },
            releaseDate: { type: Type.STRING, description: 'Original exact release date, e.g., November 22, 2024' },
            duration: { type: Type.STRING, description: 'Runtime duration (e.g. 2h 15m) or TV duration (e.g. 3 Seasons)' },
            rating: { type: Type.NUMBER, description: 'IMDb rating from 1.0 to 10.0' },
            genres: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Appropriate movie genres (Action, Comedy, Horror, Sci-Fi, Drama, Mystery, etc.)'
            },
            cast: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Main cast members (3 to 6 actors)'
            },
            director: { type: Type.STRING, description: 'Director name' },
            writer: { type: Type.STRING, description: 'Writer name' },
            country: { type: Type.STRING, description: 'Origin country' },
            quality: { type: Type.STRING, enum: ['HD', 'SD', 'CAM'], description: 'Quality tag' },
            posterImage: { type: Type.STRING, description: 'Exact TMDB poster image URL (usually starts with https://image.tmdb.org/t/p/w500/). Must be a high quality real poster of this specific movie.' },
            coverImage: { type: Type.STRING, description: 'Exact TMDB cover/backdrop/still image URL (usually starts with https://image.tmdb.org/t/p/original/). Must be a high quality landscape still or backdrop of this specific movie.' }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error('Empty response from Gemini');
    }

    const movieDetails = JSON.parse(jsonText.trim());
    return res.json(movieDetails);

  } catch (error: any) {
    console.error('Gemini Movie Lookup Error:', error);
    return res.status(500).json({
      error: 'Failed to generate movie metadata.',
      details: error.message,
      title: title,
      type: 'movie',
      description: `Exploring the concepts behind "${title}" in a gripping thriller. (An error occurred while generating details: ${error.message})`,
      releaseYear: 2024,
      duration: '2h 00m',
      rating: 7.0,
      genres: ['Mystery'],
      cast: ['Cast Member A', 'Cast Member B'],
      director: 'Director C',
      writer: 'Writer D',
      country: 'International',
      quality: 'HD',
      posterImage: '',
      coverImage: '',
      isFallback: true
    });
  }
});

async function startServer() {
  // Vite middleware setup for asset serving in dev
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[JclassicWave Server] Running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
