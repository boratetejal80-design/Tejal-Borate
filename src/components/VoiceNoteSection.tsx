import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Heart, Mic, Pause, Play, RotateCcw } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface VoiceNoteSectionProps {
  voiceNoteUrl: string;
  voiceNoteTitle: string;
  onPlayingChange: (playing: boolean) => void;
}

const WHISPER_LINES = [
  { start: 0.3, end: 3.4, text: '“Omya... ay Omya...”' },
  { start: 3.4, end: 5.8, text: '“Aik na... mala tu pahije.”' },
  { start: 5.8, end: 9.8, text: '“Mala tuch pahije re... fakta tuch pahije.”' },
  { start: 9.8, end: 14.2, text: '“Love you, love you, love you...”' },
  { start: 14.2, end: 25, text: '“Infinity love you.”' },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VoiceNoteSection: React.FC<VoiceNoteSectionProps> = ({
  voiceNoteUrl,
  voiceNoteTitle,
  onPlayingChange,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLVideoElement>(null);
  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring2Ref = useRef<HTMLDivElement>(null);
  const ring3Ref = useRef<HTMLDivElement>(null);
  const barsRef = useRef<Array<HTMLDivElement | null>>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasFinished, setHasFinished] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Scroll-triggered entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.voice-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.95,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Media events
  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;

    const onLoadedMetadata = () => {
      if (Number.isFinite(media.duration)) {
        setDuration(media.duration);
      }
    };
    const onTimeUpdate = () => {
      setCurrentTime(media.currentTime);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setHasFinished(false);
      onPlayingChange(true);
    };
    const onPause = () => {
      setIsPlaying(false);
      onPlayingChange(false);
    };
    const onEnded = () => {
      setIsPlaying(false);
      setHasFinished(true);
      onPlayingChange(false);
    };

    media.addEventListener('loadedmetadata', onLoadedMetadata);
    media.addEventListener('timeupdate', onTimeUpdate);
    media.addEventListener('play', onPlay);
    media.addEventListener('pause', onPause);
    media.addEventListener('ended', onEnded);

    return () => {
      media.removeEventListener('loadedmetadata', onLoadedMetadata);
      media.removeEventListener('timeupdate', onTimeUpdate);
      media.removeEventListener('play', onPlay);
      media.removeEventListener('pause', onPause);
      media.removeEventListener('ended', onEnded);
      onPlayingChange(false);
    };
  }, [voiceNoteUrl, onPlayingChange]);

  // Real-time audio-reactive ring & spectrum bar animation
  useEffect(() => {
    let rafId = 0;
    const barCount = 32;
    const smoothed = new Float32Array(barCount);
    const freqData = analyserRef.current
      ? new Uint8Array(analyserRef.current.frequencyBinCount)
      : null;

    let phase = 0;

    const animate = () => {
      phase += isPlaying ? 0.09 : 0.025;

      let avgEnergy = 0;
      if (isPlaying && analyserRef.current && freqData) {
        analyserRef.current.getByteFrequencyData(freqData);
        let sum = 0;
        const limit = Math.min(freqData.length, 48);
        for (let i = 0; i < limit; i++) {
          sum += freqData[i];
        }
        avgEnergy = sum / (limit * 255);
      } else if (isPlaying) {
        avgEnergy = 0.28 + Math.sin(phase * 1.4) * 0.14;
      }

      // Animate acoustic concentric halo rings
      const s1 = isPlaying ? 1 + avgEnergy * 0.24 + Math.sin(phase) * 0.03 : 1;
      const s2 = isPlaying ? 1 + avgEnergy * 0.38 + Math.cos(phase * 0.8) * 0.04 : 1;
      const s3 = isPlaying ? 1 + avgEnergy * 0.54 + Math.sin(phase * 0.6) * 0.05 : 1;

      if (ring1Ref.current) {
        ring1Ref.current.style.transform = `scale(${s1.toFixed(3)})`;
      }
      if (ring2Ref.current) {
        ring2Ref.current.style.transform = `scale(${s2.toFixed(3)})`;
      }
      if (ring3Ref.current) {
        ring3Ref.current.style.transform = `scale(${s3.toFixed(3)})`;
      }

      // Animate 32 symmetric waveform bars
      for (let i = 0; i < barCount; i++) {
        const el = barsRef.current[i];
        if (!el) continue;

        const centerDist = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const envelope = 1 - centerDist * 0.68;

        let target = 0.14;
        if (isPlaying) {
          if (analyserRef.current && freqData) {
            const bin = Math.min(freqData.length - 1, Math.floor((i / barCount) * 38));
            const norm = freqData[bin] / 255;
            const boost = Math.max(norm * 1.25, 0.22 + Math.sin(phase * 1.8 + i * 0.5) * 0.12);
            target = Math.min(1, boost * envelope + 0.12);
          } else {
            const wave =
              0.42 +
              Math.sin(phase * 2.1 + i * 0.45) * 0.28 +
              Math.cos(phase * 1.3 - i * 0.3) * 0.18;
            target = Math.max(0.16, Math.min(1, wave * envelope));
          }
        } else {
          target = 0.12 + envelope * 0.12;
        }

        smoothed[i] += (target - smoothed[i]) * 0.22;
        el.style.transform = `scaleY(${smoothed[i].toFixed(3)})`;
        el.style.opacity = isPlaying ? `${0.55 + smoothed[i] * 0.45}` : '0.35';
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const initAudioAnalyser = () => {
    const media = mediaRef.current;
    if (!media || sourceConnectedRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;

      const source = ctx.createMediaElementSource(media);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceConnectedRef.current = true;
    } catch {
      // Fallback to smooth procedural visualizer if AudioContext cannot bind
    }
  };

  const togglePlay = async () => {
    const media = mediaRef.current;
    if (!media) return;

    initAudioAnalyser();
    if (audioCtxRef.current?.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {});
    }

    if (media.paused) {
      if (hasFinished || (duration > 0 && media.currentTime >= duration - 0.1)) {
        media.currentTime = 0;
      }
      media.volume = 1;
      await media.play().catch(() => {});
    } else {
      media.pause();
    }
  };

  const handleReplay = async () => {
    const media = mediaRef.current;
    if (!media) return;
    initAudioAnalyser();
    if (audioCtxRef.current?.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {});
    }
    media.currentTime = 0;
    media.volume = 1;
    await media.play().catch(() => {});
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const media = mediaRef.current;
    if (!media || !duration) return;
    const next = Number(e.target.value);
    media.currentTime = next;
    setCurrentTime(next);
  };

  const activeWhisper =
    isPlaying || currentTime > 0.2
      ? WHISPER_LINES.find((w) => currentTime >= w.start && currentTime < w.end)?.text ??
        (hasFinished ? '“Infinity love you.”' : null)
      : null;

  return (
    <section
      id="voicenote"
      ref={sectionRef}
      className={`relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 overflow-hidden transition-colors duration-700 ${
        isPlaying
          ? 'bg-gradient-to-b from-[#090305] via-[#21060f] to-[#050505]'
          : 'bg-gradient-to-b from-[#050505] via-[#110408] to-[#050505]'
      }`}
    >
      {/* Hidden video element decodes MP4 AAC voice note cleanly */}
      <video
        ref={mediaRef}
        src={voiceNoteUrl}
        playsInline
        preload="metadata"
        className="sr-only"
        aria-hidden="true"
      />

      {/* Ambient reactive radial aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full transition-opacity duration-700 ${
          isPlaying ? 'opacity-100' : 'opacity-35'
        } bg-[radial-gradient(circle,rgba(178,13,45,0.22)_0%,rgba(197,138,138,0.08)_45%,transparent_72%)]`}
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <p className="voice-reveal text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
          Intimate Audio Keepsake · Put Headphones On
        </p>
        <h2 className="voice-reveal font-serif-editorial text-3xl sm:text-5xl font-medium text-white text-balance mb-4">
          {voiceNoteTitle}
        </h2>
        <p className="voice-reveal text-sm text-[#E8D6C3]/75 max-w-md mx-auto mb-12">
          A quiet voice note recorded just for you—tap play to hear my heart in my own voice.
        </p>

        {/* Luxury Acoustic Medallion & Concentric Rings */}
        <div className="voice-reveal relative mx-auto w-60 h-60 sm:w-72 sm:h-72 flex items-center justify-center mb-10">
          <div
            ref={ring3Ref}
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-[#B20D2D]/25 transition-transform duration-150 ease-out"
          />
          <div
            ref={ring2Ref}
            aria-hidden="true"
            className="absolute inset-5 rounded-full border border-[#C58A8A]/35 transition-transform duration-150 ease-out"
          />
          <div
            ref={ring1Ref}
            aria-hidden="true"
            className="absolute inset-10 rounded-full border border-[#E8D6C3]/35 bg-[#1b050c]/55 transition-transform duration-150 ease-out"
          />

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
            className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center gap-1 border transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A] ${
              isPlaying
                ? 'bg-[#B20D2D] border-[#E8D6C3]/60 text-white shadow-[0_0_55px_rgba(178,13,45,0.75)] scale-105'
                : 'bg-gradient-to-b from-[#240710] to-[#0f0306] border-[#C58A8A]/50 text-[#E8D6C3] hover:border-[#E8D6C3] hover:scale-105 shadow-[0_20px_50px_rgba(0,0,0,0.8)]'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 translate-x-[2px]" />
            )}
            <span className="text-[10px] tracking-[0.2em] uppercase">
              {isPlaying ? 'Listening' : hasFinished ? 'Replay' : 'Listen'}
            </span>
          </button>
        </div>

        {/* Synchronized Whisper Lyric Display */}
        <div className="min-h-[3.5rem] flex items-center justify-center mb-8">
          {activeWhisper ? (
            <p
              key={activeWhisper}
              className="font-serif-editorial italic text-2xl sm:text-4xl text-[#E8D6C3] animate-[fadeIn_0.45s_ease-out]"
            >
              {activeWhisper}
            </p>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#C58A8A]/70">
              <Mic className="w-3.5 h-3.5" />
              <span>Voice Note Ready · {formatTime(duration || 18)}</span>
            </div>
          )}
        </div>

        {/* 32-Bar Luxury Waveform Visualizer + Scrubber */}
        <div className="voice-reveal max-w-xl mx-auto p-6 rounded-2xl border border-[#C58A8A]/20 bg-[#0d0407]/85">
          <div
            aria-hidden="true"
            className="h-16 flex items-center justify-center gap-1 sm:gap-1.5 mb-5"
          >
            {Array.from({ length: 32 }).map((_, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  barsRef.current[idx] = el;
                }}
                className={`w-1 sm:w-1.5 h-14 rounded-full origin-center ${
                  idx % 3 === 0
                    ? 'bg-[#B20D2D]'
                    : idx % 2 === 0
                    ? 'bg-[#C58A8A]'
                    : 'bg-[#E8D6C3]'
                }`}
                style={{ transform: 'scaleY(0.18)', opacity: 0.35 }}
              />
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#C58A8A] tabular-nums">
            <span className="w-9 text-right">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 18}
              step={0.05}
              value={Math.min(currentTime, duration || 18)}
              onChange={handleSeek}
              aria-label="Seek voice note"
              className="flex-1 accent-[#B20D2D] h-1 bg-[#240710] rounded-lg cursor-pointer"
            />
            <span className="w-9 text-left">{formatTime(duration || 18)}</span>
          </div>

          {hasFinished && (
            <div className="mt-5 pt-4 border-t border-[#C58A8A]/15 flex items-center justify-center gap-3 animate-[fadeIn_0.5s_ease-out]">
              <Heart className="w-4 h-4 fill-[#B20D2D] text-[#B20D2D]" />
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 text-xs tracking-[0.18em] uppercase text-[#E8D6C3] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Whisper Again</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
