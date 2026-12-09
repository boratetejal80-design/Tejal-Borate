import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'crimson' | 'rosegold' | 'outline';
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  variant = 'crimson',
  strength = 0.28,
  className = '',
  onClick,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      gsap.to(el, {
        x: relX * strength,
        y: relY * strength,
        duration: 0.35,
        ease: 'power3.out',
      });
    };

    const handleLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.45)',
      });
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, [strength]);

  const variantStyles = {
    crimson:
      'bg-[#B20D2D] text-white border border-[#C58A8A]/40 hover:bg-[#930a24] shadow-[0_12px_36px_-8px_rgba(178,13,45,0.55)]',
    rosegold:
      'bg-[#C58A8A] text-[#050505] border border-[#E8D6C3]/50 hover:bg-[#d7a1a1] shadow-[0_10px_30px_-8px_rgba(197,138,138,0.4)]',
    outline:
      'bg-transparent text-[#E8D6C3] border border-[#C58A8A]/40 hover:border-[#C58A8A] hover:bg-[#240710]/60',
  };

  return (
    <button
      ref={btnRef}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.18em] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] cursor-pointer ${variantStyles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
