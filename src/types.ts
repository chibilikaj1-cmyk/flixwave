export interface ServerSource {
  id: string;
  name: string;
  url: string;
  type: 'mp4' | 'youtube' | 'hls';
}

export interface Movie {
  id: string;
  title: string;
  type: 'movie' | 'tv';
  description: string;
  coverImage: string;
  posterImage: string;
  releaseYear: number;
  releaseDate?: string;
  duration: string;
  rating: number; // 0 - 10
  genres: string[];
  cast: string[];
  director: string;
  writer?: string;
  country: string;
  quality: 'HD' | 'SD' | 'CAM';
  views: number;
  likes: number;
  dislikes: number;
  videoUrl?: string; // Default video source
  servers?: ServerSource[];
}

export interface Comment {
  id: string;
  userName: string;
  avatar: string;
  rating?: number;
  text: string;
  timestamp: string;
  likes: number;
  isUserAdded?: boolean;
}

export interface WatchHistoryItem {
  movieId: string;
  movieTitle: string;
  posterImage: string;
  progress: number; // Percentage 0 - 100
  lastWatchedAt: string;
  serverName: string;
}
