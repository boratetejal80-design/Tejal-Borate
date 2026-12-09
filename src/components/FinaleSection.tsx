import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Heart, Sparkles } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  color: string;
}

export const FinaleSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const launchRef = useRef<((xRatio?: number, yRatio?: number) => void) | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.finale-reveal', {
        y: 34,
        opacity: 0,
        duration: 1.0,
        stagger: 0.16,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });

      gsap.to('.finale-heart-glow', {
        scale: 1.09,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Luxury Fireworks + Confetti Canvas
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = section.clientWidth);
    let height = (canvas.height = section.clientHeight);

    const palette = ['#B20D2D', '#C58A8A', '#E8D6C3', '#FFFFFF', '#FF4D6D'];
    const sparks: Spark[] = [];

    const confettiCount = width < 768 ? 22 : 44;
    const confetti: Confetti[] = Array.from({ length: confettiCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 0.7 + Math.random() * 1.1,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const launchFirework = (xRatio?: number, yRatio?: number) => {
      const cx = (xRatio ?? 0.2 + Math.random() * 0.6) * width;
      const cy = (yRatio ?? 0.18 + Math.random() * 0.42) * height;
      const count = width < 768 ? 36 : 56;
      const color = palette[Math.floor(Math.random() * palette.length)];

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const speed = 1.4 + Math.random() * 3.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 52 + Math.random() * 28,
          color: i % 3 === 0 ? '#E8D6C3' : color,
          size: 1.4 + Math.random() * 1.8,
        });
      }
    };

    launchRef.current = launchFirework;

    let isVisible = false;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && sparks.length === 0) {
          launchFirework(0.28, 0.28);
          launchFirework(0.72, 0.26);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(section);

    const handleResize = () => {
      width = canvas.width = section.clientWidth;
      height = canvas.height = section.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    let tickCount = 0;
    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (isVisible) {
        tickCount++;
        if (tickCount % 95 === 0) {
          launchFirework();
        }
      }

      // Draw & update confetti
      for (let i = 0; i < confetti.length; i++) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.angle += c.spin;

        if (c.y > height + 20) {
          c.y = -15;
          c.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.globalAlpha = 0.52;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Draw & update firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.04;
        s.vx *= 0.985;
        s.life++;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        if (alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const triggerCelebration = () => {
    launchRef.current?.(0.25, 0.3);
    launchRef.current?.(0.5, 0.22);
    launchRef.current?.(0.75, 0.3);
  };

  return (
    <section
      id="celebration"
      ref={sectionRef}
      className="relative min-h-[86vh] flex items-center justify-center py-28 px-5 sm:px-8 border-t border-[#C58A8A]/15 bg-[radial-gradient(ellipse_at_center,#240710_0%,#090305_55%,#050505_100%)] overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        <div className="finale-reveal finale-heart-glow w-16 h-16 rounded-full border border-[#C58A8A]/40 bg-[#240710]/80 flex items-center justify-center shadow-[0_0_50px_rgba(178,13,45,0.65)] mb-8">
          <Heart className="w-7 h-7 fill-[#B20D2D] text-[#E8D6C3]" />
        </div>

        <p className="finale-reveal text-xs tracking-[0.26em] uppercase text-[#C58A8A] mb-4">
          10 December 2026 · Forever &amp; Always
        </p>

        <h2 className="finale-reveal font-serif-editorial text-4xl sm:text-6xl md:text-7xl font-medium text-white tracking-wide text-balance mb-5">
          Happy Birthday, Datta.
        </h2>

        <p className="finale-reveal font-serif-editorial italic text-2xl sm:text-4xl text-[#E8D6C3] mb-4">
          You will always be my OG.
        </p>

        <p className="finale-reveal text-xs tracking-[0.28em] uppercase text-[#C58A8A] mb-10">
          Made With Endless Love
        </p>

        <div className="finale-reveal">
          <MagneticButton onClick={triggerCelebration} variant="rosegold">
            <Sparkles className="w-4 h-4" />
            <span>Celebrate Again</span>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
