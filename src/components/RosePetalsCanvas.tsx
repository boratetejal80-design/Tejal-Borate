import React, { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  alpha: number;
  color: string;
}

export const RosePetalsCanvas: React.FC<{ intensity?: 'subtle' | 'celebration' }> = ({
  intensity = 'subtle',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const count =
      intensity === 'celebration' ? (isMobile ? 28 : 54) : isMobile ? 12 : 24;

    const colors = [
      'rgba(178, 13, 45, 0.72)',
      'rgba(128, 12, 38, 0.65)',
      'rgba(197, 138, 138, 0.48)',
      'rgba(62, 10, 26, 0.75)',
    ];

    const createPetal = (randomY: boolean): Petal => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -30 - Math.random() * 80,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.45 + Math.random() * 0.85,
      size: 6 + Math.random() * 8,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.022,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.018,
      alpha: 0.35 + Math.random() * 0.45,
      color: colors[Math.floor(Math.random() * colors.length)],
    });

    const petals: Petal[] = Array.from({ length: count }, () => createPetal(true));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y > height + 40) {
          petals[i] = createPetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        // Organic rose petal silhouette
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(
          p.size * 0.95,
          -p.size * 0.45,
          p.size * 0.85,
          p.size * 0.65,
          0,
          p.size,
        );
        ctx.bezierCurveTo(
          -p.size * 0.85,
          p.size * 0.65,
          -p.size * 0.95,
          -p.size * 0.45,
          0,
          -p.size,
        );
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
};
