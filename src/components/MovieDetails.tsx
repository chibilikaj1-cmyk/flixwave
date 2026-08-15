import React, { useState, useEffect } from 'react';
import { Star, ThumbsUp, ThumbsDown, MessageSquare, Calendar, Clock, Landmark, User, Share2, Plus, Check, Play, X } from 'lucide-react';
import { Movie, Comment, ServerSource } from '../types';
import VideoPlayer from './VideoPlayer';

interface MovieDetailsProps {
  movie: Movie;
  relatedMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
}

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'c1',
    userName: 'CineLover88',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop',
    rating: 8,
    text: 'Honestly, this remains one of my absolute favorites! The nostalgic early-2000s humor and outstanding parodies are incredibly well-timed. Cindy Campbell is an iconic character!',
    timestamp: '2 days ago',
    likes: 42
  },
  {
    id: 'c2',
    userName: 'HorrorNerd99',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
    rating: 5,
    text: 'A bit dated in some parts, but the physical comedy is top tier. The Wayans brothers absolutely nailed the spoof formula. Still holds up for a movie night with friends!',
    timestamp: '5 days ago',
    likes: 18
  },
  {
    id: 'c3',
    userName: 'RetroFlix',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop',
    rating: 9,
    text: 'The cinematography of Nolan is simply unmatched in space movies. The Hans Zimmer soundtrack sends shivers down my spine every single time. 10/10 masterpiece!',
    timestamp: '1 week ago',
    likes: 124
  }
];

export default function MovieDetails({
  movie,
  relatedMovies,
  onSelectMovie
}: MovieDetailsProps) {
  const [activeServer, setActiveServer] = useState<ServerSource>({
    id: 's1',
    name: 'UpToStream (HD)',
    url: movie.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    type: 'mp4'
  });

  const [comments, setComments] = useState<Comment[]>(INITIAL_COMMENTS);
  const [commentText, setCommentText] = useState('');
  const [userCommentRating, setUserCommentRating] = useState<number>(10);
  const [hasLiked, setHasLiked] = useState<boolean | null>(null); // true, false, or null
  const [likesCount, setLikesCount] = useState(movie.likes);
  const [dislikesCount, setDislikesCount] = useState(movie.dislikes);

  const [shareToast, setShareToast] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  // Interactive 5-star rating state
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Sync active server on movie change
  useEffect(() => {
    if (movie.servers && movie.servers.length > 0) {
      setActiveServer(movie.servers[0]);
    } else {
      setActiveServer({
        id: 's1',
        name: 'UpToStream (HD)',
        url: movie.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        type: 'mp4'
      });
    }

    // Load active movie rating from local storage
    const savedRating = localStorage.getItem(`user_rating_${movie.id}`);
    if (savedRating) {
      setUserRating(parseInt(savedRating, 10));
    } else {
      setUserRating(null);
    }

    // Load local comments specific to this movie if they exist, or fallback
    const localComments = localStorage.getItem(`comments_${movie.id}`);
    if (localComments) {
      setComments(JSON.parse(localComments));
    } else {
      // Filter initial comments to match the theme somewhat
      const filtered = INITIAL_COMMENTS.filter(c => {
        if (movie.id.includes('scary-movie')) return c.userName !== 'RetroFlix';
        if (movie.id.includes('interstellar')) return c.userName !== 'CineLover88';
        return true;
      });
      setComments(filtered);
    }
    setHasLiked(null);
    setLikesCount(movie.likes);
    setDislikesCount(movie.dislikes);
  }, [movie]);

  const handleRateMovie = (rating: number) => {
    setUserRating(rating);
    localStorage.setItem(`user_rating_${movie.id}`, String(rating));
  };

  const handleLike = () => {
    if (hasLiked === true) {
      setHasLiked(null);
      setLikesCount(prev => prev - 1);
    } else {
      if (hasLiked === false) {
        setDislikesCount(prev => prev - 1);
      }
      setHasLiked(true);
      setLikesCount(prev => prev + 1);
    }
  };

  const handleDislike = () => {
    if (hasLiked === false) {
      setHasLiked(null);
      setDislikesCount(prev => prev - 1);
    } else {
      if (hasLiked === true) {
        setLikesCount(prev => prev - 1);
      }
      setHasLiked(false);
      setDislikesCount(prev => prev + 1);
    }
  };

  const handleProgressUpdate = (progress: number, currentTime: number) => {
    // Silently track progress locally or do nothing since history is removed
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment: Comment = {
      id: `uc-${Date.now()}`,
      userName: 'You (Viewer)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
      rating: userCommentRating,
      text: commentText,
      timestamp: 'Just now',
      likes: 0,
      isUserAdded: true
    };

    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    setCommentText('');
    localStorage.setItem(`comments_${movie.id}`, JSON.stringify(updatedComments));
  };

  const handleShare = () => {
    setShareToast(true);
    setTimeout(() => {
      setShareToast(false);
    }, 2500);
  };

  const defaultServers = [
    { id: 's1', name: 'UpToStream (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', type: 'mp4' as const },
    { id: 's2', name: 'SuperVideo (HD)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', type: 'mp4' as const },
    { id: 's3', name: 'VidCloud (720p)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', type: 'mp4' as const }
  ];

  const activeServers = movie.servers && movie.servers.length > 0 ? movie.servers : defaultServers;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" id={`movie-detail-view-${movie.id}`}>
      
      {/* Video Player & Server Block */}
      <div className="mb-8">
        <VideoPlayer
          movieTitle={movie.title}
          servers={activeServers}
          activeServer={activeServer}
          setActiveServer={setActiveServer}
          onProgressUpdate={handleProgressUpdate}
          savedProgressPercent={0}
        />
      </div>

      {/* Grid of Movie metadata, comments section, and sidebar recommendations */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Left/Middle Column (Synopsis, Info, Comments) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Info Box */}
          <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/15 p-6 space-y-6">
            <div className="flex flex-col gap-6 sm:flex-row">
              {/* Poster Column */}
              <div className="w-full shrink-0 sm:w-44 select-none">
                <img
                  src={movie.posterImage}
                  alt={movie.title}
                  referrerPolicy="no-referrer"
                  className="w-full rounded-xl border border-zinc-800 object-cover shadow-md aspect-[2/3]"
                />
              </div>

              {/* Description & Action Column */}
              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-bold text-white uppercase tracking-wider shadow-sm">
                      {movie.quality}
                    </span>
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-300 capitalize">
                      {movie.type}
                    </span>
                    <div className="flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-xs font-bold text-yellow-500 shadow-sm">
                      <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                      <span>{movie.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <h2 className="text-2xl font-extrabold text-white md:text-3xl tracking-tight">
                    {movie.title}
                  </h2>

                  {/* Interactive User Star Rating Component */}
                  <div className="flex items-center gap-2.5 py-1 bg-zinc-900/35 border border-zinc-800/40 rounded-xl px-3 w-fit select-none">
                    <span className="text-[11px] font-extrabold text-zinc-400 uppercase tracking-wider">
                      {userRating !== null ? 'Your Rating:' : 'Rate This Movie:'}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isSelected = userRating !== null && star <= userRating;
                        const isHovered = hoverRating !== null && star <= hoverRating;
                        return (
                          <button
                            key={star}
                            id={`user-star-btn-${star}`}
                            onClick={() => handleRateMovie(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(null)}
                            className="transition-all active:scale-90 duration-100 p-0.5 focus:outline-none"
                            aria-label={`Rate ${star} Stars`}
                          >
                            <Star
                              className={`h-4.5 w-4.5 transition-colors ${
                                isHovered
                                  ? 'fill-yellow-400 text-yellow-400 scale-110'
                                  : isSelected
                                    ? 'fill-yellow-500 text-yellow-500'
                                    : 'text-zinc-600 hover:text-zinc-400'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    {userRating !== null && (
                      <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
                        <span className="text-xs font-bold text-yellow-500 font-mono">
                          {userRating}/5
                        </span>
                        <button
                          onClick={() => {
                            setUserRating(null);
                            localStorage.removeItem(`user_rating_${movie.id}`);
                          }}
                          className="text-[9px] font-extrabold text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-widest cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed font-normal opacity-90">
                    {movie.description}
                  </p>
                </div>

                {/* Rating Likes / Add to Watchlist / Share Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <div className="flex items-center rounded-full border border-zinc-800 bg-zinc-950/40 p-0.5 shadow-sm">
                    <button
                      id="like-btn"
                      onClick={handleLike}
                      className={`flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                        hasLiked === true
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                      }`}
                    >
                      <ThumbsUp className={`h-3.5 w-3.5 ${hasLiked === true ? 'fill-emerald-400' : ''}`} />
                      <span>{likesCount.toLocaleString()}</span>
                    </button>
                    <div className="h-4 w-[1px] bg-zinc-800" />
                    <button
                      id="dislike-btn"
                      onClick={handleDislike}
                      className={`flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                        hasLiked === false
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                      }`}
                    >
                      <ThumbsDown className={`h-3.5 w-3.5 ${hasLiked === false ? 'fill-rose-400' : ''}`} />
                      <span>{dislikesCount.toLocaleString()}</span>
                    </button>
                  </div>

                  <button
                    id="share-btn"
                    onClick={handleShare}
                    className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950/40 px-4 py-2 text-xs font-bold text-zinc-300 transition-colors hover:bg-zinc-900 hover:text-white shadow-sm"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share Link</span>
                  </button>

                  <button
                    id="watch-trailer-btn"
                    onClick={() => setIsTrailerOpen(true)}
                    className="flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-400 transition-colors shadow-sm cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Watch Trailer</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Share link confirmation toast */}
            {shareToast && (
              <div className="animate-fade-in rounded-lg bg-zinc-900 border border-blue-500/30 px-4 py-2.5 text-xs font-semibold text-blue-400 shadow-md">
                Stream Link Copied to clipboard! Share it with friends to watch together.
              </div>
            )}

            {/* Tech Specs Grid Details */}
            <div className="grid grid-cols-1 gap-4 border-t border-zinc-800/60 pt-6 sm:grid-cols-2 text-sm font-medium">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
                  <span className="text-zinc-500">Director:</span>
                  <span className="text-zinc-200">{movie.director}</span>
                </div>
                {movie.writer && (
                  <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
                    <span className="text-zinc-500">Writer:</span>
                    <span className="text-zinc-200 max-w-[180px] text-right truncate" title={movie.writer}>{movie.writer}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2 sm:border-0 sm:pb-0">
                  <span className="text-zinc-500">{movie.releaseDate ? 'Release Date:' : 'Release Year:'}</span>
                  <span className="text-zinc-200 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{movie.releaseDate || movie.releaseYear}</span>
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
                  <span className="text-zinc-500">Country:</span>
                  <span className="text-zinc-200">{movie.country}</span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
                  <span className="text-zinc-500">Duration:</span>
                  <span className="text-zinc-200 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{movie.duration}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Views:</span>
                  <span className="text-zinc-200 font-mono text-xs">{movie.views.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Cast section */}
            <div className="border-t border-zinc-800/60 pt-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Cast</h4>
              <div className="flex flex-wrap gap-2">
                {movie.cast.map((actor) => (
                  <div
                    key={actor}
                    className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/40 px-3 py-1 text-xs text-zinc-300 font-medium"
                  >
                    <User className="h-3 w-3 text-zinc-500" />
                    <span>{actor}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Social Commenting Section */}
          <div className="space-y-5 rounded-2xl border border-zinc-800/60 bg-zinc-900/15 p-6" id="comments-section">
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              <h3 className="text-lg font-bold text-white tracking-wide">
                Comments & Discussion
              </h3>
              <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-mono font-bold text-zinc-400">
                {comments.length}
              </span>
            </div>

            {/* Post Comment Form */}
            <form onSubmit={handlePostComment} className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold text-zinc-400">Your Rating score:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setUserCommentRating(star)}
                      className={`h-6 w-6 rounded flex items-center justify-center text-xs font-bold transition-all ${
                        userCommentRating >= star
                          ? 'bg-blue-600 text-white font-extrabold scale-105'
                          : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                      }`}
                    >
                      {star}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <textarea
                  placeholder="Write an honest comment, review or reaction..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/50 p-4 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:bg-zinc-950 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  id="post-comment-btn"
                  className="rounded-full bg-blue-600 px-6 py-2 text-xs font-bold text-white transition-all hover:bg-blue-500 shadow-md active:scale-95"
                >
                  Post Review
                </button>
              </div>
            </form>

            {/* List of comments */}
            <div className="space-y-4 pt-2">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 border-b border-zinc-800/40 pb-4 last:border-0 last:pb-0" id={`comment-card-${comment.id}`}>
                  {/* Avatar */}
                  <div className="h-10 w-10 shrink-0 select-none rounded-full overflow-hidden bg-zinc-800">
                    <img src={comment.avatar} alt={comment.userName} className="h-full w-full object-cover" />
                  </div>

                  {/* Comment Body */}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-zinc-100">{comment.userName}</span>
                        {comment.rating !== undefined && (
                          <span className="rounded bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-450">
                            Rating: {comment.rating}/10
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-500">{comment.timestamp}</span>
                    </div>
                    <p className="text-sm text-zinc-300 font-normal leading-relaxed">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar Column (Related content) */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/15 p-5">
            <h3 className="text-base font-extrabold text-white tracking-wide border-b border-zinc-800 pb-3 mb-4 uppercase">
              You May Also Like
            </h3>

            <div className="space-y-4">
              {relatedMovies.length === 0 ? (
                <p className="text-xs text-zinc-500">No recommended items matching this genre.</p>
              ) : (
                relatedMovies.slice(0, 5).map((m) => (
                  <div
                    key={m.id}
                    id={`sidebar-movie-${m.id}`}
                    onClick={() => onSelectMovie(m)}
                    className="group flex cursor-pointer gap-3.5 rounded-xl border border-transparent p-1.5 transition-all hover:border-zinc-800/60 hover:bg-zinc-900/30"
                  >
                    {/* Poster thumbnail */}
                    <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                      <img
                        src={m.posterImage}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    {/* Meta info */}
                    <div className="flex flex-col justify-center space-y-1 overflow-hidden">
                      <h4 className="text-sm font-semibold text-zinc-200 group-hover:text-blue-500 transition-colors truncate">
                        {m.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span>{m.releaseYear}</span>
                        <span>•</span>
                        <div className="flex items-center gap-0.5 text-yellow-500 font-bold text-[11px]">
                          <Star className="h-2.5 w-2.5 fill-yellow-500 text-yellow-500" />
                          <span>{m.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-zinc-600 truncate max-w-[150px]">
                        {m.genres.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Trailer Modal */}
      {isTrailerOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in"
          id="trailer-modal"
          onClick={() => setIsTrailerOpen(false)}
        >
          {/* Accent glow element */}
          <div className="absolute h-[450px] w-[450px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />

          <div 
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-950 shadow-2xl transition-all animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-900 px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_#f59e0b]" />
                <h3 className="text-xs font-black text-white uppercase tracking-widest">
                  {movie.title} &mdash; Official Trailer
                </h3>
              </div>
              <button
                onClick={() => setIsTrailerOpen(false)}
                className="rounded-full bg-zinc-900 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                aria-label="Close Trailer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Video Container */}
            <div className="aspect-video w-full bg-black">
              <video
                src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4"
                controls
                autoPlay
                className="h-full w-full object-contain"
                poster={movie.coverImage || movie.posterImage}
              />
            </div>

            {/* Footer info banner */}
            <div className="bg-zinc-900/40 px-6 py-3.5 flex items-center justify-between text-xs text-zinc-400 font-medium border-t border-zinc-900">
              <span className="flex items-center gap-2 text-zinc-500">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                HD Streaming Node Live
              </span>
              <span className="font-mono text-[10px] bg-zinc-950 px-2.5 py-1 rounded text-zinc-400 border border-zinc-800/60 shadow-inner">
                1080p | STEREO | 2.39:1
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
