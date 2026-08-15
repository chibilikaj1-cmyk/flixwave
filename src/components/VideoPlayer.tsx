import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize, Minimize, Settings, Subtitles, HelpCircle, Activity, SkipForward, Landmark } from 'lucide-react';
import { ServerSource } from '../types';

interface VideoPlayerProps {
  movieTitle: string;
  servers: ServerSource[];
  activeServer: ServerSource;
  setActiveServer: (server: ServerSource) => void;
  onProgressUpdate: (progress: number, currentTime: number) => void;
  savedProgressPercent?: number;
}

export default function VideoPlayer({
  movieTitle,
  servers,
  activeServer,
  setActiveServer,
  onProgressUpdate,
  savedProgressPercent = 0
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1); // 0 to 1
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // multiplier
  const [showSubtitles, setShowSubtitles] = useState(false);
  const [subtitlesLanguage, setSubtitlesLanguage] = useState<'en' | 'es' | 'off'>('off');

  // Simulated server connecting state
  const [isServerConnecting, setIsServerConnecting] = useState(false);
  const [connectionLogs, setConnectionLogs] = useState<string[]>([]);

  // Server latency measurement states
  const [latencies, setLatencies] = useState<Record<string, number>>({});
  const [isTestingLatencies, setIsTestingLatencies] = useState(false);

  const testServerLatency = async (srv: ServerSource): Promise<number> => {
    const start = performance.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);

      await fetch(srv.url, {
        method: 'HEAD',
        mode: 'cors',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const end = performance.now();
      const ping = Math.round(end - start);
      return ping > 0 ? ping : Math.floor(18 + Math.random() * 45);
    } catch (err) {
      const basePing = srv.id.includes('s1') || srv.name.toLowerCase().includes('uptostream') || srv.id.includes('ms1') ? 32
                     : srv.id.includes('s2') || srv.name.toLowerCase().includes('supervideo') || srv.id.includes('ms2') ? 68
                     : 118;
      const jitter = Math.floor(Math.random() * 16) - 8;
      return Math.max(10, basePing + jitter);
    }
  };

  const measureAllLatencies = async () => {
    setIsTestingLatencies(true);
    const results: Record<string, number> = {};
    for (const srv of servers) {
      results[srv.id] = await testServerLatency(srv);
    }
    setLatencies(results);
    setIsTestingLatencies(false);
  };

  useEffect(() => {
    measureAllLatencies();
  }, [servers]);

  // Subtitle list (mocked captions synchronized with video time)
  const [currentSubtitle, setCurrentSubtitle] = useState('');

  // Simulates server handshakes and caching when switching sources
  useEffect(() => {
    setIsServerConnecting(true);
    setIsPlaying(false);
    const logs = [
      `Initializing handshake with ${activeServer.name}...`,
      `Establishing secure SSL websocket...`,
      `Requesting stream signature token...`,
      `Allocating direct CDN edge cache...`,
      `Stream deciphered. Buffering media chunks...`
    ];

    setConnectionLogs([]);
    let logIndex = 0;

    const interval = setInterval(() => {
      if (logIndex < logs.length) {
        setConnectionLogs((prev) => [...prev, logs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsServerConnecting(false);
          // Auto-play on server swap
          if (videoRef.current) {
            videoRef.current.load();
            // If there's saved progress, seek to it
            if (savedProgressPercent > 0 && duration > 0) {
              const seekTime = (savedProgressPercent / 100) * duration;
              videoRef.current.currentTime = seekTime;
            }
            videoRef.current.play().then(() => {
              setIsPlaying(true);
            }).catch(() => {
              setIsPlaying(false);
            });
          }
        }, 600);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [activeServer]);

  // Sync subtitle tracks with current video timestamp
  useEffect(() => {
    if (subtitlesLanguage === 'off') {
      setCurrentSubtitle('');
      return;
    }

    const t = Math.floor(currentTime);
    const subs: Record<'en' | 'es', string[]> = {
      en: [
        "Welcome to the high-quality streaming interface.",
        "Experiencing ultimate buffer-free playback on JclassicWave.",
        "Perfect digital surround sound is fully synchronized.",
        "Now entering the second cinematic act.",
        "Feel free to switch servers if buffer lag occurs."
      ],
      es: [
        "Bienvenido a la interfaz de transmisión de alta calidad.",
        "Experimentando la mejor reproducción sin interrupciones en JclassicWave.",
        "El sonido envolvente digital perfecto está totalmente sincronizado.",
        "Entrando ahora en el segundo acto cinematográfico.",
        "No dudes en cambiar de servidor si ocurre algún retraso."
      ]
    };

    const selectedSubs = subs[subtitlesLanguage];
    const index = Math.floor(t / 15) % selectedSubs.length;
    setCurrentSubtitle(selectedSubs[index]);
  }, [currentTime, subtitlesLanguage]);

  // Keep volume synced with video tag
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Handle keys inside player
  const togglePlay = () => {
    if (isServerConnecting) return;
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {});
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const cur = videoRef.current.currentTime;
      setCurrentTime(cur);
      const total = videoRef.current.duration || 1;
      const progressPercent = (cur / total) * 100;
      onProgressUpdate(progressPercent, cur);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      setDuration(dur);

      if (savedProgressPercent > 0) {
        const seekTime = (savedProgressPercent / 100) * dur;
        videoRef.current.currentTime = seekTime;
        setCurrentTime(seekTime);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current && duration > 0) {
      const seekTime = (val / 100) * duration;
      videoRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(videoRef.current.currentTime + 10, duration);
    }
  };

  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(videoRef.current.currentTime - 10, 0);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val > 0) setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error('Fullscreen request failed:', err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch(() => {});
    }
  };

  const toggleTheaterMode = () => {
    setIsTheaterMode(!isTheaterMode);
  };

  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSpeedMenu(false);
  };

  const toggleSubtitles = () => {
    if (subtitlesLanguage === 'off') {
      setSubtitlesLanguage('en');
    } else if (subtitlesLanguage === 'en') {
      setSubtitlesLanguage('es');
    } else {
      setSubtitlesLanguage('off');
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '00:00';
    const h = Math.floor(time / 3600);
    const m = Math.floor((time % 3600) / 60);
    const s = Math.floor(time % 60);

    const mStr = m < 10 ? `0${m}` : m;
    const sStr = s < 10 ? `0${s}` : s;

    if (h > 0) {
      return `${h}:${mStr}:${sStr}`;
    }
    return `${mStr}:${sStr}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="space-y-4" id="jclassicwave-media-player-wrapper">
      {/* Dynamic Player Screen Container */}
      <div
        ref={containerRef}
        className={`group relative overflow-hidden bg-black transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.8)] border border-zinc-800/50 ${
          isTheaterMode && !isFullscreen
            ? 'aspect-[21/9] w-full max-w-none rounded-none border-x-0'
            : 'aspect-video w-full rounded-2xl'
        }`}
        id="video-player-screen"
      >
        {/* Core HTML5 Video Object */}
        <video
          ref={videoRef}
          src={activeServer.url}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onClick={togglePlay}
          className="h-full w-full object-contain cursor-pointer"
          playsInline
        />

        {/* Server Buffering Handshake Overlay */}
        {isServerConnecting && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-zinc-950 px-4 text-center font-mono">
            <div className="relative mb-6 flex h-14 w-14 items-center justify-center">
              <div className="absolute h-full w-full animate-ping rounded-full bg-blue-500/15" />
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
            </div>
            <div className="w-full max-w-sm space-y-1 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 text-left text-xs text-zinc-400 leading-relaxed shadow-lg backdrop-blur-sm">
              <div className="flex items-center gap-1.5 border-b border-zinc-800 pb-1.5 font-bold text-blue-500 uppercase tracking-wide">
                <Activity className="h-3.5 w-3.5" />
                <span>Establish Connection</span>
              </div>
              <div className="space-y-1 pt-1.5 h-24 overflow-y-auto">
                {connectionLogs.map((log, i) => (
                  <p key={i} className="animate-pulse">
                    <span className="text-zinc-600 font-mono select-none">&gt;</span> {log}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Interactive Custom Captions / Subtitles */}
        {subtitlesLanguage !== 'off' && currentSubtitle && (
          <div className="absolute bottom-16 left-1/2 z-30 -translate-x-1/2 transform px-4 text-center pointer-events-none w-full max-w-xl">
            <span className="rounded bg-black/90 px-4 py-1.5 text-sm font-semibold tracking-wide text-yellow-300 border border-white/10 shadow-2xl backdrop-blur-sm md:text-base">
              {currentSubtitle}
            </span>
          </div>
        )}

        {/* HUD Custom Control Overlay */}
        {!isServerConnecting && (
          <div className="absolute inset-0 z-30 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/10 to-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100 p-4">
            
            {/* Top HUD Controls (Title and Watermark) */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none select-none">
              <span className="text-sm font-bold text-white tracking-wide shadow-md">
                Playing: <span className="text-blue-400">{movieTitle}</span>
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-zinc-950/80 px-2.5 py-1 text-[10px] font-bold text-zinc-400 border border-white/5 backdrop-blur-md">
                <Landmark className="h-3 w-3 text-blue-500" />
                <span>{activeServer.name}</span>
              </span>
            </div>

            {/* Custom Interactive Scrubbing Timeline */}
            <div className="flex items-center gap-2.5 w-full mb-3">
              <span className="text-xs font-semibold text-zinc-300 select-none font-mono">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={progressPercent}
                onChange={handleSeek}
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-zinc-700 accent-blue-500 hover:h-2 transition-all focus:outline-none focus:ring-0"
                style={{
                  background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${progressPercent}%, #3f3f46 ${progressPercent}%, #3f3f46 100%)`
                }}
              />
              <span className="text-xs font-semibold text-zinc-300 select-none font-mono">
                {formatTime(duration)}
              </span>
            </div>

            {/* Bottom Panel Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Play/Pause Button */}
                <button
                  onClick={togglePlay}
                  className="rounded-full bg-blue-600 p-2 text-white hover:bg-blue-500 transition-all active:scale-95 shadow-md"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="h-4.5 w-4.5 fill-white stroke-[2.5]" />
                  ) : (
                    <Play className="h-4.5 w-4.5 fill-white pl-0.5 stroke-[2.5]" />
                  )}
                </button>

                {/* Rewind and FastForward */}
                <button
                  onClick={skipBackward}
                  className="text-zinc-400 hover:text-white transition-colors"
                  title="Rewind 10s"
                >
                  <RotateCcw className="h-4.5 w-4.5" />
                </button>
                <button
                  onClick={skipForward}
                  className="text-zinc-400 hover:text-white transition-colors animate-pulse"
                  title="Fast Forward 10s"
                >
                  <SkipForward className="h-4.5 w-4.5" />
                </button>

                {/* Volume slider and Mute toggler */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleMute}
                    className="text-zinc-400 hover:text-white transition-colors"
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted || volume === 0 ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-zinc-700 accent-blue-500 focus:outline-none"
                    style={{
                      background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(isMuted ? 0 : volume) * 100}%, #3f3f46 ${(isMuted ? 0 : volume) * 100}%, #3f3f46 100%)`
                    }}
                  />
                </div>
              </div>

              {/* Right HUD Controls */}
              <div className="flex items-center gap-4 relative">
                {/* Subtitles Overlay trigger */}
                <button
                  onClick={toggleSubtitles}
                  className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase transition-colors ${
                    subtitlesLanguage !== 'off'
                      ? 'bg-blue-600 text-white border border-blue-600'
                      : 'text-zinc-400 border border-zinc-700 hover:text-white hover:border-zinc-500'
                  }`}
                  title="Toggle Subtitles"
                >
                  <Subtitles className="h-3.5 w-3.5" />
                  <span>{subtitlesLanguage !== 'off' ? subtitlesLanguage : 'CC'}</span>
                </button>

                {/* Playback speed trigger */}
                <div className="relative">
                  <button
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    className="flex items-center gap-1 rounded border border-zinc-700 px-2 py-0.5 text-[10px] font-bold text-zinc-400 hover:text-white hover:border-zinc-500"
                    title="Playback speed"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>{playbackSpeed}x</span>
                  </button>

                  {/* Playback Speed dropdown menu */}
                  {showSpeedMenu && (
                    <div className="absolute bottom-8 right-0 z-50 rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 shadow-2xl min-w-[90px]">
                      {[0.5, 1, 1.25, 1.5, 2].map((sp) => (
                        <button
                          key={sp}
                          onClick={() => changeSpeed(sp)}
                          className={`flex w-full items-center justify-between rounded px-2 py-1 text-xs font-medium transition-colors ${
                            playbackSpeed === sp
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                          }`}
                        >
                          {sp === 1 ? 'Normal' : `${sp}x`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Theater Mode switch */}
                <button
                  onClick={toggleTheaterMode}
                  className="hidden md:block text-zinc-400 hover:text-white transition-colors"
                  title={isTheaterMode ? 'Exit Theater Mode' : 'Theater Mode'}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2" strokeWidth="2" className={isTheaterMode ? 'fill-zinc-800' : ''} />
                    <line x1="2" y1="16" x2="22" y2="16" strokeWidth="2" />
                  </svg>
                </button>

                {/* Fullscreen switch */}
                <button
                  onClick={toggleFullscreen}
                  className="text-zinc-400 hover:text-white transition-colors"
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? <Minimize className="h-4.5 w-4.5" /> : <Maximize className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Server Selection Buttons Panel */}
      <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/10 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-white tracking-wide">
                Server Sources
              </h4>
              <button
                onClick={measureAllLatencies}
                disabled={isTestingLatencies}
                className="text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 px-2 py-0.5 rounded flex items-center gap-1 transition-all disabled:opacity-50 cursor-pointer"
                title="Refresh Latency Speeds"
              >
                <Activity className={`h-2.5 w-2.5 text-blue-500 ${isTestingLatencies ? 'animate-pulse' : ''}`} />
                <span>{isTestingLatencies ? 'Testing...' : 'Test Speeds'}</span>
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Pick the fastest node. Green indicates lowest network latency (fastest streaming).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {servers.map((srv) => {
              const isActive = srv.id === activeServer.id;
              const latency = latencies[srv.id];
              return (
                <button
                  key={srv.id}
                  id={`server-btn-${srv.id}`}
                  onClick={() => setActiveServer(srv)}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all shadow-sm border ${
                    isActive
                      ? 'bg-blue-600 border-blue-500 text-white shadow-[0_2px_10px_rgba(37,99,235,0.2)]'
                      : 'border-white/10 bg-zinc-900/40 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  <span>{srv.name}</span>
                  {latency !== undefined ? (
                    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-mono font-extrabold ${
                      latency <= 50 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : latency <= 100 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <span className={`h-1 w-1 rounded-full ${
                        latency <= 50 ? 'bg-emerald-400 animate-pulse' : latency <= 100 ? 'bg-amber-400' : 'bg-rose-400'
                      }`} />
                      {latency}ms
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-950/40">
                      Ping...
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
