import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Heart } from 'lucide-react';
import { LoveReason } from '../types/experience';

gsap.registerPlugin(ScrollTrigger);

interface ReasonsSectionProps {
  reasons: LoveReason[];
}

const TiltReasonCard: React.FC<{
  reason: LoveReason;
  isRevealed: boolean;
  onToggle: () => void;
}> = ({ reason, isRevealed, onToggle }) => {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * 12;
    const rotX = (0.5 - py) * 12;

    setGlowPos({ x: px * 100, y: py * 100 });

    gsap.to(el, {
      rotateX: rotX,
      rotateY: rotY,
      transformPerspective: 900,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.55,
      ease: 'power3.out',
    });
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onToggle}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-expanded={isRevealed}
      className={`reason-card group relative min-h-[250px] p-7 sm:p-8 rounded-2xl border text-left flex flex-col justify-between transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A] overflow-hidden ${
        isRevealed
          ? 'border-[#B20D2D]/70 bg-gradient-to-br from-[#240710]/85 via-[#110408] to-[#050505]'
          : 'border-[#C58A8A]/20 bg-gradient-to-b from-[#130509] to-[#070506] hover:border-[#C58A8A]/45'
      }`}
    >
      {/* Subtle radial cursor lighting */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(280px circle at ${glowPos.x}% ${glowPos.y}%, rgba(178, 13, 45, 0.18), transparent 70%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="relative z-10 flex items-center justify-between w-full">
        <span className="font-serif-editorial text-2xl text-[#C58A8A] tabular-nums">
          {reason.index}.
        </span>
        <Heart
          className={`w-4 h-4 transition-colors duration-300 ${
            isRevealed
              ? 'fill-[#B20D2D] text-[#B20D2D]'
              : 'text-[#C58A8A]/50 group-hover:text-[#C58A8A]'
          }`}
        />
      </div>

      <div className="relative z-10 mt-6">
        <h3 className="font-serif-editorial text-2xl sm:text-3xl font-medium text-white mb-3">
          {reason.title}
        </h3>

        {isRevealed ? (
          <p className="text-sm text-[#E8D6C3]/90 leading-relaxed animate-[fadeIn_0.35s_ease-out]">
            {reason.message}
          </p>
        ) : (
          <p className="text-xs tracking-[0.2em] uppercase text-[#C58A8A]/75 group-hover:text-[#E8D6C3] transition-colors">
            {reason.preview}
          </p>
        )}
      </div>
    </button>
  );
};

export const ReasonsSection: React.FC<ReasonsSectionProps> = ({ reasons }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.reason-card', {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleReason = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="reasons"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 bg-gradient-to-b from-[#050505] via-[#120409] to-[#050505]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
            Six Truths · Click Each Card
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl md:text-6xl font-medium text-white text-balance">
            Things I Love About You.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((reason) => (
            <TiltReasonCard
              key={reason.id}
              reason={reason}
              isRevealed={Boolean(revealedIds[reason.id])}
              onToggle={() => toggleReason(reason.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
