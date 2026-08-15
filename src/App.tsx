import { useState, useEffect } from 'react';
import { Film, Star, Play, Sparkles, SlidersHorizontal, ArrowLeft, RefreshCw, Crown } from 'lucide-react';
import { Movie } from './types';
import { INITIAL_MOVIES, GENRES_LIST, COUNTRIES_LIST, SERVERS_POOL } from './data/movies';
import Header from './components/Header';
import HeroCarousel from './components/HeroCarousel';
import MovieGrid from './components/MovieGrid';
import MovieDetails from './components/MovieDetails';
import PricingModal from './components/PricingModal';

const getCinematicImageForGenres = (genres: string[], type: 'poster' | 'cover'): string => {
  const isCover = type === 'cover';
  const genresStr = genres.join(' ');
  if (genresStr.includes('Horror') || genresStr.includes('Thriller')) {
    return isCover ? 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=1600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop';
  }
  if (genresStr.includes('Sci-Fi') || genresStr.includes('Fantasy')) {
    return isCover ? 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=600&auto=format&fit=crop';
  }
  if (genresStr.includes('Action') || genresStr.includes('Adventure')) {
    return isCover ? 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1547234935-80c7145ec969?q=80&w=600&auto=format&fit=crop';
  }
  if (genresStr.includes('Comedy')) {
    return isCover ? 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop';
  }
  return isCover ? 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=600&auto=format&fit=crop';
};

export default function App() {
  const [moviesList, setMoviesList] = useState<Movie[]>(INITIAL_MOVIES);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchActiveQuery, setSearchActiveQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'views'>('recent');
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [aiStatusLog, setAiStatusLog] = useState('');
  const [movies2WatchFeed, setMovies2WatchFeed] = useState<Movie[]>([]);
  const [movies2WatchLatest, setMovies2WatchLatest] = useState<Movie[]>([]);
  const [movies2WatchTrending, setMovies2WatchTrending] = useState<Movie[]>([]);
  const [movies2WatchMostTrending, setMovies2WatchMostTrending] = useState<Movie[]>([]);
  const [isLoadingLatest, setIsLoadingLatest] = useState<boolean>(true);
  const [latestFeedError, setLatestFeedError] = useState<string | null>(null);
  const [showPlans, setShowPlans] = useState(false);

  useEffect(() => {
    let initialLoadedMovies = INITIAL_MOVIES;
    const localMovies = localStorage.getItem('flixwave_movies');
    if (localMovies) {
      try {
        initialLoadedMovies = JSON.parse(localMovies);
        setMoviesList(initialLoadedMovies);
      } catch (e) {}
    }

    async function syncMovies2Watch() {
      try {
        setIsLoadingLatest(true);
        const response = await fetch('/api/latest-movies');
        if (response.ok) {
          const data = await response.json();
          const latestItems = data.latest || [];
          const trendingItems = data.trending || [];
          const mostTrendingItems = data.mostTrending || [];
          setMovies2WatchLatest(latestItems);
          setMovies2WatchTrending(trendingItems);
          setMovies2WatchMostTrending(mostTrendingItems);
          const flatList = [...mostTrendingItems, ...trendingItems, ...latestItems];
          setMovies2WatchFeed(flatList);
          setMoviesList(prev => {
            const merged = [...prev];
            flatList.forEach((fm: Movie) => {
              if (!merged.some(m => m.id === fm.id)) merged.unshift(fm);
            });
            localStorage.setItem('flixwave_movies', JSON.stringify(merged));
            return merged;
          });
          setLatestFeedError(null);
        } else {
          throw new Error('Connection failed');
        }
      } catch (err: any) {
        setLatestFeedError('Could not load live feed.');
      } finally {
        setIsLoadingLatest(false);
      }
    }
    syncMovies2Watch();
  }, []);

  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
    setCurrentTab('movie-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = async (query: string) => {
    const trimmed = query.trim();
    setSearchActiveQuery(trimmed);
    if (!trimmed) return;
    const localMatches = moviesList.filter(m =>
      m.title.toLowerCase().includes(trimmed.toLowerCase()) ||
      m.genres.some(g => g.toLowerCase().includes(trimmed.toLowerCase()))
    );
    if (localMatches.length > 0) { setCurrentTab('browse-search'); return; }
    if (trimmed.length >= 2) {
      setIsSearchingAI(true);
      setAiStatusLog('Searching global movie databases...');
      const logs = ['Interrogating cinematic indexes...', 'Fetching metadata and posters...', 'Generating stream nodes...', 'Almost ready...'];
      let logIdx = 0;
      const logInterval = setInterval(() => { if (logIdx < logs.length) { setAiStatusLog(logs[logIdx]); logIdx++; } }, 600);
      try {
        const response = await fetch('/api/movie-lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: trimmed })
        });
        if (!response.ok) throw new Error('API error');
        const details = await response.json();
        clearInterval(logInterval);
        const generatedId = `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.floor(Math.random() * 90000 + 10000)}`;
        const posterImg = details.posterImage || getCinematicImageForGenres(details.genres, 'poster');
        const coverImg = details.coverImage || getCinematicImageForGenres(details.genres, 'cover');
        const servers = SERVERS_POOL.map((srv, idx) => ({ id: `s-${idx + 1}`, name: srv.name, url: srv.url, type: 'mp4' as const }));
        const newMovie: Movie = {
          id: generatedId, title: details.title || trimmed,
          type: details.type === 'tv' ? 'tv' : 'movie',
          description: details.description || `An epic journey: "${trimmed}".`,
          coverImage: coverImg, posterImage: posterImg,
          releaseYear: details.releaseYear || 2024, releaseDate: details.releaseDate,
          duration: details.duration || '2h 0m', rating: details.rating || 7.5,
          genres: details.genres?.length > 0 ? details.genres : ['Adventure'],
          cast: details.cast?.length > 0 ? details.cast : ['Lead Actor'],
          director: details.director || 'Director', writer: details.writer || 'Writer',
          country: details.country || 'United States', quality: details.quality || 'HD',
          views: Math.floor(Math.random() * 1200000 + 150000),
          likes: Math.floor(Math.random() * 50000), dislikes: Math.floor(Math.random() * 1000),
          videoUrl: SERVERS_POOL[0].url, servers
        };
        const updatedMovies = [newMovie, ...moviesList];
        setMoviesList(updatedMovies);
        localStorage.setItem('flixwave_movies', JSON.stringify(updatedMovies));
        handleSelectMovie(newMovie);
      } catch (err) {
        console.error('AI lookup failed:', err);
      } finally {
        setIsSearchingAI(false);
        setAiStatusLog('');
      }
    }
  };

  const sortMoviesList = (movies: Movie[]) => [...movies].sort((a, b) => {
    if (sortBy === 'recent') return b.releaseYear - a.releaseYear;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'views') return b.views - a.views;
    return 0;
  });

  const getFilteredMovies = (type?: 'movie' | 'tv') => {
    const filtered = moviesList.filter(m => {
      const matchesType = type ? m.type === type : true;
      const matchesGenre = selectedGenre === 'All' ? true : m.genres.includes(selectedGenre);
      const matchesCountry = selectedCountry === 'All' ? true : m.country === selectedCountry;
      return matchesType && matchesGenre && matchesCountry;
    });
    return sortMoviesList(filtered);
  };

  const getSearchResults = () => sortMoviesList(moviesList.filter(m =>
    m.title.toLowerCase().includes(searchActiveQuery.toLowerCase()) ||
    m.genres.some(g => g.toLowerCase().includes(searchActiveQuery.toLowerCase()))
  ));

  const getRelatedMovies = () => !selectedMovie ? [] : moviesList.filter(m =>
    m.id !== selectedMovie.id && m.genres.some(g => selectedMovie.genres.includes(g))
  );

  const filterDropdowns = (
    <div className="flex flex-wrap items-center gap-3">
      {[
        { label: 'Genre', value: selectedGenre, setter: setSelectedGenre, options: GENRES_LIST },
        { label: 'Country', value: selectedCountry, setter: setSelectedCountry, options: COUNTRIES_LIST },
      ].map(({ label, value, setter, options }) => (
        <div key={label} className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 px-3 py-1.5">
          <span className="text-xs text-zinc-500">{label}:</span>
          <select value={value} onChange={e => setter(e.target.value)} className="bg-transparent text-xs font-semibold text-zinc-200 outline-none cursor-pointer">
            {options.map(o => <option key={o} value={o} className="bg-zinc-950">{o}</option>)}
          </select>
        </div>
      ))}
      <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 px-3 py-1.5">
        <span className="text-xs text-zinc-500">Sort:</span>
        <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="bg-transparent text-xs font-semibold text-zinc-200 outline-none cursor-pointer">
          <option value="recent" className="bg-zinc-950">Most Recent</option>
          <option value="rating" className="bg-zinc-950">Highest Rated</option>
          <option value="views" className="bg-zinc-950">Most Viewed</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col antialiased">

      <PricingModal isOpen={showPlans} onClose={() => setShowPlans(false)} />

      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => { setCurrentTab(tab); setSearchActiveQuery(''); }}
        onSearch={handleSearch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onShowPlans={() => setShowPlans(true)}
      />

      {/* AI Search Overlay */}
      {isSearchingAI && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/95 p-4 text-center font-mono">
          <div className="relative mb-8 flex h-20 w-20 items-center justify-center">
            <div className="absolute h-full w-full animate-ping rounded-full bg-rose-500/10" />
            <div className="absolute h-16 w-16 animate-pulse rounded-full border border-dashed border-rose-500/40" />
            <Sparkles className="h-8 w-8 text-rose-500 animate-bounce" />
          </div>
          <h3 className="text-xl font-extrabold text-white tracking-wide mb-2">
            Flix<span className="text-rose-400">Wave</span> AI Search
          </h3>
          <p className="text-sm text-zinc-400 max-w-sm mb-4 leading-relaxed">
            Searching for <span className="text-rose-400 font-bold">"{searchActiveQuery}"</span> across global movie databases.
          </p>
          <div className="w-full max-w-xs rounded-full bg-zinc-900 h-1.5 overflow-hidden border border-zinc-800">
            <div className="bg-gradient-to-r from-amber-400 via-rose-500 to-violet-600 h-full w-2/3 animate-pulse" />
          </div>
          <p className="text-[11px] text-zinc-500 mt-4 italic uppercase tracking-widest animate-pulse">{aiStatusLog}</p>
        </div>
      )}

      <main className="flex-1 pb-16">

        {/* HOME */}
        {currentTab === 'home' && (
          <div className="space-y-12">
            <HeroCarousel movies={moviesList} onSelectMovie={handleSelectMovie} />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">

              {/* Ad Banner */}
              <div className="bg-gradient-to-r from-zinc-900 to-zinc-800 border border-zinc-700/40 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Advertisement</span>
                  <p className="text-white font-bold text-sm">🎬 Get <span className="text-rose-400">FlixWave Premium</span> — HD, No Ads, Offline Viewing</p>
                  <p className="text-zinc-500 text-xs mt-0.5">Starting at just $3.99/month</p>
                </div>
                <button onClick={() => setShowPlans(true)} className="shrink-0 bg-gradient-to-r from-rose-600 to-amber-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-rose-500/20 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" /> Try Free
                </button>
              </div>

              {/* Genre filter */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-900 pb-5">
                <div className="flex items-center gap-2.5">
                  <SlidersHorizontal className="h-4 w-4 text-rose-500" />
                  <span className="text-sm font-bold tracking-wider text-zinc-400 uppercase">Browse Genres</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {GENRES_LIST.map((genre) => (
                    <button key={genre} onClick={() => setSelectedGenre(genre)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all border ${selectedGenre === genre ? 'bg-rose-600 border-rose-500 text-white shadow-md shadow-rose-500/20' : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800'}`}>
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {selectedGenre === 'All' ? (
                <>
                  <MovieGrid movies={moviesList.filter(m => m.type === 'movie')} title="Trending Movies" onSelectMovie={handleSelectMovie} limit={12} showAd={false} />
                  <MovieGrid movies={moviesList.filter(m => m.type === 'tv')} title="Latest TV Series" onSelectMovie={handleSelectMovie} limit={12} showAd={false} />

                  {isLoadingLatest && (
                    <div className="flex items-center gap-3 py-8">
                      <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-zinc-500 text-sm">Loading live feed from movies2watch...</span>
                    </div>
                  )}

                  {movies2WatchMostTrending.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-zinc-900/60">
                      <div className="flex items-center gap-3">
                        <div className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                        <h2 className="text-xl font-extrabold text-white">Most <span className="text-rose-400">Trending</span></h2>
                      </div>
                      <MovieGrid movies={movies2WatchMostTrending} onSelectMovie={handleSelectMovie} showAd />
                    </div>
                  )}

                  {movies2WatchTrending.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-zinc-900/60">
                      <div className="flex items-center gap-3">
                        <div className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
                        <h2 className="text-xl font-extrabold text-white">Trending <span className="text-amber-400">Now</span></h2>
                      </div>
                      <MovieGrid movies={movies2WatchTrending} onSelectMovie={handleSelectMovie} showAd />
                    </div>
                  )}

                  {movies2WatchLatest.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-zinc-900/60">
                      <div className="flex items-center gap-3">
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <h2 className="text-xl font-extrabold text-white">Latest <span className="text-emerald-400">Uploads</span></h2>
                      </div>
                      <MovieGrid movies={movies2WatchLatest} onSelectMovie={handleSelectMovie} showAd />
                    </div>
                  )}

                  {latestFeedError && !isLoadingLatest && movies2WatchFeed.length === 0 && (
                    <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-center text-sm text-zinc-500">
                      Live feed unavailable. Showing cached content. <button onClick={() => window.location.reload()} className="text-rose-400 font-semibold ml-1 hover:underline">Retry</button>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                    <h2 className="text-xl font-extrabold text-white">{selectedGenre} <span className="text-rose-400">Collection</span></h2>
                    <button onClick={() => setSelectedGenre('All')} className="text-xs font-semibold text-rose-500 hover:text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 px-3.5 py-2 rounded-lg transition-all">
                      Show All
                    </button>
                  </div>
                  {(() => {
                    const combined = [...moviesList, ...movies2WatchMostTrending, ...movies2WatchTrending, ...movies2WatchLatest];
                    const seen = new Set<string>();
                    const unique = combined.filter(m => { if (seen.has(m.id)) return false; seen.add(m.id); return m.genres.includes(selectedGenre); });
                    return unique.length === 0
                      ? <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-zinc-800 text-zinc-500 text-sm">No titles in this genre</div>
                      : <MovieGrid movies={unique} onSelectMovie={handleSelectMovie} showAd />;
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MOVIES */}
        {currentTab === 'movies' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-5">
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Movies</h1>
              {filterDropdowns}
            </div>
            <MovieGrid movies={getFilteredMovies('movie')} onSelectMovie={handleSelectMovie} showAd />
          </div>
        )}

        {/* TV */}
        {currentTab === 'tv' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-5">
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">TV Series</h1>
              {filterDropdowns}
            </div>
            <MovieGrid movies={getFilteredMovies('tv')} onSelectMovie={handleSelectMovie} showAd />
          </div>
        )}

        {/* MOVIE DETAIL */}
        {currentTab === 'movie-detail' && selectedMovie && (
          <div>
            <div className="border-b border-zinc-900 bg-zinc-950/40">
              <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                <button onClick={() => setCurrentTab('home')} className="flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors uppercase tracking-wider">
                  ← Back to Browse
                </button>
              </div>
            </div>
            <MovieDetails movie={selectedMovie} relatedMovies={getRelatedMovies()} onSelectMovie={handleSelectMovie} />
          </div>
        )}

        {/* SEARCH RESULTS */}
        {currentTab === 'browse-search' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
            <div className="border-b border-zinc-800 pb-5 flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Search Results</h1>
                <p className="text-xs text-zinc-500 mt-1">Results for <span className="text-rose-400 font-bold">"{searchActiveQuery}"</span></p>
              </div>
              <button onClick={() => { setSearchActiveQuery(''); setSearchQuery(''); setCurrentTab('home'); }}
                className="text-xs font-bold text-rose-500 hover:underline px-2 py-1">
                Clear Search
              </button>
            </div>
            <MovieGrid movies={getSearchResults()} onSelectMovie={handleSelectMovie} showAd />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-10 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-tr from-rose-600 to-amber-500 rounded-xl flex items-center justify-center">
                <Film className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-black text-white">Flix<span className="text-rose-400">Wave</span></span>
            </div>
            <div className="flex flex-wrap gap-6 text-xs text-zinc-600">
              {['Home', 'Movies', 'TV Series', 'Contact'].map(l => (
                <a key={l} href="#" className="hover:text-rose-400 transition-colors">{l}</a>
              ))}
            </div>
            <div>
              <button onClick={() => setShowPlans(true)} className="flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:opacity-90 transition-all">
                <Crown className="w-3.5 h-3.5" /> Go Premium
              </button>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-zinc-900 text-center text-xs text-zinc-600">
            FlixWave © {new Date().getFullYear()} — Stream Movies & TV Series Online Free. For entertainment purposes only.
          </div>
        </div>
      </footer>
    </div>
  );
}
