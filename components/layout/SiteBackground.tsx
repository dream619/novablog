'use client';

import { useEffect, useRef, useState } from 'react';

interface SiteBackgroundProps {
  mediaUrl: string;
}

const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.ogg', '.mov', '.m4v'];

function isVideoSource(url: string) {
  const normalized = url.toLowerCase().split('?')[0].split('#')[0];
  return VIDEO_EXTENSIONS.some((extension) => normalized.endsWith(extension));
}

function posterUrl(videoUrl: string): string | null {
  const match = videoUrl.match(/\.(mp4|webm|ogg|mov|m4v)$/);
  return match ? videoUrl.replace(match[0], '-poster.jpg') : null;
}

export function SiteBackground({ mediaUrl }: SiteBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const isVideo = isVideoSource(mediaUrl);
  const poster = isVideo ? posterUrl(mediaUrl) : null;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !isVideo) return;

    const onCanPlayThrough = () => {
      el.play().catch(() => {});
      setVideoReady(true);
    };

    if (el.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
      onCanPlayThrough();
    } else {
      el.addEventListener('canplaythrough', onCanPlayThrough, { once: true });
    }

    return () => el.removeEventListener('canplaythrough', onCanPlayThrough);
  }, [mediaUrl, isVideo]);

  if (isVideo) {
    return (
      <div className="site-background">
        {/* 即时显示的渐变背景 */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460]" />

        {/* 视频加载前显示海报帧 */}
        {poster && !videoReady && (
          <div
            className="site-background-media"
            style={{
              backgroundImage: `url("${poster}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        )}

        {/* 视频本身（就绪后淡入） */}
        <video
          ref={videoRef}
          className={`site-background-media transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
          autoPlay
          muted
          loop
          playsInline
          disableRemotePlayback
          preload="auto"
          poster={poster ?? undefined}
          aria-hidden="true"
        >
          <source src={mediaUrl} />
        </video>
      </div>
    );
  }

  return (
    <div
      className="site-background"
      style={{
        backgroundImage: `url("${mediaUrl}")`,
      }}
    />
  );
}
