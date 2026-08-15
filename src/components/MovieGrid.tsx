import { Play, Star, Lock } from 'lucide-react';
import { Movie } from '../types';

interface MovieGridProps {
  movies: Movie[];
  title?: string;
  onSelectMovie: (movie: Movie) => void;
  limit?: number;
  showAd?: boolean;
}

// Ad banner between movies
const AdBanner = () => (
  <div className="col-span-2 sm:col-span-3 md:col-span-4 lg:col-span-5 xl:col-span-6 my-2">
    <div className="relative bg-gradient-to-r from-zinc-900 to-zinc-800 border border-zinc-700/50 rounded-xl p-4 flex items-center justify-between overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)', backgroundSize: '8px 8px' }} />
      <div className="relative z-10">
        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Advertisement</span>
        <p className="text-white font-bold text-sm">🎯 Upgrade to <span className="text-amber-400">FlixWave Premium</span> — Zero Ads, HD Quality</p>
        <p className="text-zinc-400 text-xs mt-0.5">Starting from just $3.99/month</p>
      </div>
      <button className="shrink-0 bg-gradient-to-r from-rose-600 to-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:opacity-90 transition-all ml-4">
        Try Free
      </button>
    </div>
  </div>
);

export default function MovieGrid({ movies, title, onSelectMovie, limit, showAd = true }: MovieGridProps) {
  const displayMovies = limit ? movies.slice(0, limit) : movies;

  return (
    <div className="space-y-5">
      {title && (
        <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3">
          <h2 className="text-lg font-bold tracking-tight text-white md:text-xl">{title}</h2>
          <span className="text-[11px] text-zinc-600 font-mono">{movies.length} titles</span>
        </div>
      )}

      {displayMovies.length === 0 ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/10 text-center">
          <p className="text-sm font-medium text-zinc-400">No titles found</p>
          <p className="text-xs text-zinc-600 mt-1">Try a different search or filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {displayMovies.map((movie, index) => (
            <>
              {/* Ad every 12 cards */}
              {showAd && index > 0 && index % 12 === 0 && <AdBanner key={`ad-${index}`} />}

              <div key={movie.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-800/30 bg-zinc-900/30 transition-all duration-300 hover:border-zinc-600/50 hover:bg-zinc-900/60 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50 cursor-pointer"
                onClick={() => onSelectMovie(movie)}>

                {/* Poster */}
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
                  <div className="absolute left-2 top-2 z-10 flex flex-col gap-1">
                    <span className="rounded-md bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white uppercase tracking-wider shadow-md">
                      {movie.quality}
                    </span>
                  </div>
                  <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5 rounded-md bg-black/70 px-1.5 py-0.5 backdrop-blur-sm">
                    <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                    <span className="text-[10px] font-bold text-amber-400">{movie.rating.toFixed(1)}</span>
                  </div>

                  <img src={movie.posterImage} alt={movie.title} referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white shadow-xl shadow-rose-500/30 mb-3">
                      <Play className="h-6 w-6 fill-white pl-0.5" />
                    </div>
                    <p className="text-white text-xs font-bold text-center line-clamp-2">{movie.title}</p>
                    <div className="flex flex-wrap gap-1 mt-2 justify-center">
                      {movie.genres.slice(0, 2).map(g => (
                        <span key={g} className="text-[9px] text-zinc-300 bg-white/10 px-1.5 py-0.5 rounded-full">{g}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-2.5 flex flex-col flex-1">
                  <h3 className="text-xs font-bold text-zinc-100 line-clamp-1 group-hover:text-rose-400 transition-colors">{movie.title}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] text-zinc-500">
                    <span>{movie.releaseYear}</span>
                    <span className="text-zinc-700">·</span>
                    <span>{movie.type === 'tv' ? 'TV' : 'Movie'}</span>
                  </div>
                </div>
              </div>
            </>
          ))}
        </div>
      )}
    </div>
  );
}
