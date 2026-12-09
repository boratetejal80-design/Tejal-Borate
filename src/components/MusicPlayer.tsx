import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface MusicPlayerProps {
  songUrl: string;
  songTitle: string;
  shouldAutoStart: boolean;
  isDucked?: boolean;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  songUrl,
  songTitle,
  shouldAutoStart,
  isDucked = false,
}) => {
  const mediaRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const hasAutoStartedRef = useRef(false);

  // Smoothly duck background music when voice note plays
  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    const targetVol = isDucked ? 0.1 : 0.72;
    const startVol = media.volume;
    const startTime = performance.now();
    const duration = 380;
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      media.volume = startVol + (targetVol - startVol) * t;
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isDucked]);

  // Start playback only after explicit user interaction (e.g. clicking "Enter Your World")
  useEffect(() => {
    if (!shouldAutoStart || hasAutoStartedRef.current) return;
    hasAutoStartedRef.current = true;
    const media = mediaRef.current;
    if (!media) return;

    media.volume = isDucked ? 0.1 : 0.72;
    media
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        setIsPlaying(false);
      });
  }, [shouldAutoStart, isDucked]);

  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;

    const onTimeUpdate = () => {
      if (media.duration && Number.isFinite(media.duration)) {
        setProgress((media.currentTime / media.duration) * 100);
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    media.addEventListener('timeupdate', onTimeUpdate);
    media.addEventListener('play', onPlay);
    media.addEventListener('pause', onPause);

    return () => {
      media.removeEventListener('timeupdate', onTimeUpdate);
      media.removeEventListener('play', onPlay);
      media.removeEventListener('pause', onPause);
    };
  }, [songUrl]);

  const togglePlay = async () => {
    const media = mediaRef.current;
    if (!media) return;

    if (media.paused) {
      try {
        await media.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      media.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const media = mediaRef.current;
    if (!media) return;
    media.muted = !media.muted;
    setIsMuted(media.muted);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {/* Hidden video element decodes MP4/MP3/M4A audio tracks reliably */}
      <video
        ref={mediaRef}
        src={songUrl}
        loop
        playsInline
        preload="metadata"
        className="sr-only"
        aria-hidden="true"
      />

      <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-full border border-[#C58A8A]/35 bg-[#0a0406]/95 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.85)]">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          className="w-9 h-9 rounded-full bg-[#B20D2D] hover:bg-[#930a24] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A]"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 translate-x-[1px]" />
          )}
        </button>

        <div className="hidden sm:flex flex-col min-w-[124px] max-w-[165px]">
          <div className="flex items-center gap-1.5">
            <Music className="w-3 h-3 text-[#C58A8A] shrink-0" />
            <span className="text-[11px] font-medium text-white truncate">
              {songTitle}
            </span>
          </div>
          <div className="mt-1.5 h-[2px] w-full rounded-full bg-[#C58A8A]/20 overflow-hidden">
            <div
              className="h-full bg-[#C58A8A] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Animated Sound Equalizer Visualizer */}
        <div
          aria-hidden="true"
          className="flex items-end gap-[3px] h-4 px-1"
        >
          <span
            className={`w-[2px] rounded-full bg-[#C58A8A] origin-bottom transition-all ${
              isPlaying ? 'h-4 animate-eq-1' : 'h-1.5 opacity-45'
            }`}
          />
          <span
            className={`w-[2px] rounded-full bg-[#E8D6C3] origin-bottom transition-all ${
              isPlaying ? 'h-4 animate-eq-2' : 'h-2 opacity-45'
            }`}
          />
          <span
            className={`w-[2px] rounded-full bg-[#B20D2D] origin-bottom transition-all ${
              isPlaying ? 'h-4 animate-eq-3' : 'h-1 opacity-45'
            }`}
          />
          <span
            className={`w-[2px] rounded-full bg-[#C58A8A] origin-bottom transition-all ${
              isPlaying ? 'h-4 animate-eq-4' : 'h-2.5 opacity-45'
            }`}
          />
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className="p-1.5 rounded-full text-[#C58A8A] hover:text-white transition-colors cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};
