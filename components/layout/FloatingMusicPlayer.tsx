'use client';

import { ChevronDown, ListMusic, Minimize2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { playlist } from '@/config/music';

function formatTime(time: number) {
  if (!Number.isFinite(time) || time < 0) {
    return '0:00';
  }

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60)
    .toString()
    .padStart(2, '0');

  return `${minutes}:${seconds}`;
}

export function FloatingMusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const startedRef = useRef(false);
  const currentTrack = playlist[currentIndex];

  const progressPercent = useMemo(() => {
    if (!duration) {
      return 0;
    }

    return (progress / duration) * 100;
  }, [duration, progress]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const syncProgress = () => setProgress(audio.currentTime);
    const syncDuration = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      setCurrentIndex((prev) => (prev + 1) % playlist.length);
      setProgress(0);
    };

    audio.addEventListener('timeupdate', syncProgress);
    audio.addEventListener('loadedmetadata', syncDuration);
    audio.addEventListener('durationchange', syncDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', syncProgress);
      audio.removeEventListener('loadedmetadata', syncDuration);
      audio.removeEventListener('durationchange', syncDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.src = currentTrack.src;
    audio.load();
    setProgress(0);
    setDuration(0);

    if (!startedRef.current) {
      // 首次加载：尝试自动播放
      const tryPlay = () => {
        audio.play().then(() => {
          startedRef.current = true;
          setIsPlaying(true);
        }).catch(() => {
          // 浏览器阻止了自动播放，等用户首次点击页面时再尝试
        });
      };

      // 立即尝试
      if (audio.readyState >= 2) {
        tryPlay();
      } else {
        audio.addEventListener('canplay', tryPlay, { once: true });
      }

      // 用户首次点击页面任意位置时，如果还没播放则触发播放
      const onInteraction = () => {
        if (startedRef.current) return;
        audio.play().then(() => {
          startedRef.current = true;
          setIsPlaying(true);
        }).catch(() => {});
      };
      document.addEventListener('pointerdown', onInteraction, { once: true });

      return () => {
        audio.removeEventListener('canplay', tryPlay);
        document.removeEventListener('pointerdown', onInteraction);
      };
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (!isPlaying) {
      audio.pause();
      return;
    }

    void audio.play().catch(() => {
      setIsPlaying(false);
    });
  }, [currentTrack, isPlaying]);

  const togglePlayback = () => {
    setIsPlaying((prev) => !prev);
  };

  const selectTrack = (index: number) => {
    setCurrentIndex(index);
    setIsPlaying(true);
  };

  const playPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
    setIsPlaying(true);
  };

  const playNext = () => {
    setCurrentIndex((prev) => (prev + 1) % playlist.length);
    setIsPlaying(true);
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.currentTime = value;
    setProgress(value);
  };

  if (!expanded) {
    return (
      <>
        <audio ref={audioRef} preload="auto" />

        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="fixed bottom-4 right-4 z-[70] h-14 w-14 overflow-hidden rounded-full border-2 border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all duration-200 hover:scale-110 active:scale-95"
          aria-label="展开播放器"
        >
          <span
            className="absolute inset-0 rounded-full bg-[#1a1a1a]"
            style={{ animation: isPlaying ? 'player-spin 3s linear infinite' : 'none' }}
          >
            <span className="absolute inset-[3px] rounded-full border border-white/[0.05]" />
            <span className="absolute inset-[7px] rounded-full border border-white/[0.05]" />
            <span className="absolute inset-[11px] rounded-full border border-white/[0.05]" />
            <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent" />
          </span>

          <span
            className="absolute inset-[11px] z-10 flex items-center justify-center rounded-full text-[10px] font-bold text-white shadow-[0_0_6px_rgba(0,0,0,0.5)]"
            style={{ background: currentTrack.coverGradient }}
          >
            {isPlaying ? (
              currentTrack.title.slice(0, 1)
            ) : (
              <Play className="ml-px h-3 w-3 fill-white" />
            )}
          </span>
        </button>
      </>
    );
  }

  return (
    <>
      <audio ref={audioRef} preload="auto" />

      <div
        className="fixed bottom-4 right-4 z-[70] w-[calc(100vw-2rem)] max-w-sm md:bottom-6 md:right-6 md:max-w-[380px]"
        style={{ animation: 'player-expand 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      >
        <div className="glass-panel overflow-hidden rounded-[28px] border border-surface-border shadow-[0_22px_60px_rgba(17,24,28,0.18)]">
          <div className="relative">
            <div className="absolute inset-x-0 top-0 h-1 bg-[rgba(15,118,110,0.12)]" aria-hidden="true">
              <div
                className="h-full bg-[linear-gradient(90deg,#0f766e,#d4a55d)] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="absolute right-2.5 top-2.5 z-10">
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-surface-border bg-[rgba(255,255,255,0.28)] text-text-secondary transition hover:bg-[rgba(255,255,255,0.42)] hover:text-text-primary"
                aria-label="收起播放器"
              >
                <Minimize2 className="h-3 w-3" />
              </button>
            </div>

            <div className="flex items-center gap-4 px-4 pb-4 pt-5">
              <div
                className="flex h-16 w-16 shrink-0 items-end overflow-hidden rounded-2xl border border-white/30 p-3 text-lg font-semibold text-white"
                style={{ background: currentTrack.coverGradient }}
                aria-hidden="true"
              >
                {currentTrack.title.slice(0, 1)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] uppercase tracking-[0.26em] text-text-tertiary">Now playing</p>
                <p className="mt-1 truncate text-base font-semibold text-text-primary">{currentTrack.title}</p>
                <div className="mt-1 flex items-center gap-2 text-sm text-text-secondary">
                  <Volume2 className="h-3.5 w-3.5" />
                  <span className="truncate">{currentTrack.artist}</span>
                </div>
              </div>

            </div>

            <div className="px-4">
              <input
                type="range"
                min={0}
                max={duration || 0}
                value={Math.min(progress, duration || 0)}
                onChange={(event) => handleSeek(Number(event.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[rgba(23,33,38,0.08)] accent-[var(--accent)]"
                aria-label="播放进度"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-text-tertiary">
                <span>{formatTime(progress)}</span>
                <span>{duration ? formatTime(duration) : currentTrack.durationLabel || '--:--'}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-4 py-4">
              <button
                type="button"
                onClick={playPrevious}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-surface-border bg-[rgba(255,255,255,0.25)] text-text-secondary transition hover:bg-[rgba(255,255,255,0.42)] hover:text-text-primary"
                aria-label="上一曲"
              >
                <SkipBack className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={togglePlayback}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#0f766e,#d4a55d)] text-white shadow-[0_16px_28px_rgba(15,118,110,0.26)] transition hover:scale-[1.02]"
                aria-label={isPlaying ? '暂停' : '播放'}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
              </button>

              <button
                type="button"
                onClick={playNext}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-surface-border bg-[rgba(255,255,255,0.25)] text-text-secondary transition hover:bg-[rgba(255,255,255,0.42)] hover:text-text-primary"
                aria-label="下一曲"
              >
                <SkipForward className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="flex justify-center px-4 pb-1">
              <button
                type="button"
                onClick={() => setIsPlaylistOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full border border-surface-border bg-[rgba(255,255,255,0.28)] px-3.5 py-1.5 text-xs text-text-secondary transition hover:bg-[rgba(255,255,255,0.42)] hover:text-text-primary"
                aria-label={isPlaylistOpen ? '收起歌单' : '展开歌单'}
              >
                <ListMusic className="h-3.5 w-3.5" />
                <span>{playlist.length} 首</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${isPlaylistOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {isPlaylistOpen && (
              <div className="border-t border-surface-border bg-[rgba(255,255,255,0.18)] px-3 pb-3 pt-2">
                <div className="mb-2 flex items-center justify-between px-2 pt-1">
                  <p className="text-xs uppercase tracking-[0.26em] text-text-tertiary">Playlist</p>
                  <p className="text-xs text-text-tertiary">{playlist.length} tracks</p>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {playlist.map((track, index) => {
                    const isActive = index === currentIndex;

                    return (
                      <button
                        key={track.src}
                        type="button"
                        onClick={() => selectTrack(index)}
                        className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                          isActive
                            ? 'border-[rgba(15,118,110,0.28)] bg-[rgba(15,118,110,0.12)]'
                            : 'border-transparent bg-[rgba(255,255,255,0.18)] hover:border-surface-border hover:bg-[rgba(255,255,255,0.28)]'
                        }`}
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-end overflow-hidden rounded-xl px-2 py-1.5 text-sm font-semibold text-white"
                          style={{ background: track.coverGradient }}
                          aria-hidden="true"
                        >
                          {track.title.slice(0, 1)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-text-primary">{track.title}</p>
                          <p className="truncate text-xs text-text-secondary">{track.artist}</p>
                        </div>
                        <span className="text-xs text-text-tertiary">
                          {track.durationLabel || (isActive ? formatTime(duration) : '--:--')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
