import { useState, useEffect } from 'react';
import { Play, Star, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { Movie } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface HeroCarouselProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
}

export default function HeroCarousel({ movies, onSelectMovie }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const heroMovies = movies.slice(0, 5);

  useEffect(() => {
    if (heroMovies.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroMovies.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [heroMovies.length]);

  if (heroMovies.length === 0) return null;

  const current = heroMovies[currentIndex];

  return (
    <div className="relative h-[500px] sm:h-[560px] md:h-[620px] lg:h-[680px] w-full overflow-hidden bg-zinc-950">
      {/* BG Image */}
      <AnimatePresence mode="wait">
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }} className="absolute inset-0">
          <img src={current.coverImage} alt={current.title} referrerPolicy="no-referrer"
            className="w-full h-full object-cover brightness-[0.4]" />
        </motion.div>
      </AnimatePresence>

      {/* Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent z-10" />
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/40 to-transparent z-10" />

      {/* Content */}
      <div className="absolute inset-0 z-20 flex items-end">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-14 md:pb-20">
          <AnimatePresence mode="wait">
            <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6 }} className="max-w-2xl space-y-4">

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-rose-600 text-white text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">{current.quality}</span>
                <span className="bg-zinc-900/80 border border-white/10 text-zinc-300 text-[10px] font-semibold px-2.5 py-1 rounded-md uppercase tracking-wider backdrop-blur-sm">{current.type}</span>
                <div className="flex items-center gap-1 bg-zinc-900/80 border border-white/10 px-2.5 py-1 rounded-md backdrop-blur-sm">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span className="text-[11px] font-bold text-amber-400">{current.rating.toFixed(1)}</span>
                </div>
                <span className="text-zinc-400 text-sm">{current.releaseYear}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400 text-sm">{current.duration}</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-none">
                {current.title}
              </h1>

              {/* Genres */}
              <div className="flex flex-wrap gap-1.5">
                {current.genres.map(g => (
                  <span key={g} className="text-xs text-zinc-300 border border-zinc-700/60 bg-zinc-900/50 px-2.5 py-1 rounded-full backdrop-blur-sm">{g}</span>
                ))}
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-zinc-300 line-clamp-3 max-w-lg leading-relaxed">{current.description}</p>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button onClick={() => onSelectMovie(current)}
                  className="flex items-center gap-2 bg-white text-zinc-950 px-6 py-3 rounded-xl font-black text-sm hover:bg-zinc-200 transition-all shadow-2xl">
                  <Play className="h-4 w-4 fill-zinc-950" /> Watch Now
                </button>
                <button onClick={() => onSelectMovie(current)}
                  className="flex items-center gap-2 bg-zinc-800/80 border border-white/10 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-zinc-700/80 transition-all backdrop-blur-sm">
                  <Info className="h-4 w-4" /> More Info
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation arrows */}
      <button onClick={() => setCurrentIndex(prev => (prev === 0 ? heroMovies.length - 1 : prev - 1))}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/40 hover:bg-black/70 border border-white/10 rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button onClick={() => setCurrentIndex(prev => (prev + 1) % heroMovies.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/40 hover:bg-black/70 border border-white/10 rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm">
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Slide thumbnails */}
      <div className="absolute bottom-5 right-4 sm:right-8 z-30 hidden sm:flex gap-2">
        {heroMovies.map((m, i) => (
          <button key={i} onClick={() => setCurrentIndex(i)}
            className={`relative overflow-hidden rounded-lg transition-all duration-300 ${i === currentIndex ? 'w-16 h-10 ring-2 ring-rose-500' : 'w-12 h-8 opacity-50 hover:opacity-80'}`}>
            <img src={m.posterImage} alt={m.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 z-30 h-0.5 bg-white/5">
        <motion.div key={currentIndex} className="h-full bg-rose-500" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 7, ease: 'linear' }} />
      </div>
    </div>
  );
}
