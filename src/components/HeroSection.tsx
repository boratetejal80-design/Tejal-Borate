import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  heroPhotoUrl: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ heroPhotoUrl }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const beam1Ref = useRef<HTMLDivElement>(null);
  const beam2Ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 34,
        opacity: 0,
        duration: 1.15,
        stagger: 0.14,
        ease: 'power3.out',
        delay: 0.15,
      });

      // Ambient drifting light beams
      gsap.to(beam1Ref.current, {
        xPercent: 18,
        yPercent: -8,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to(beam2Ref.current, {
        xPercent: -16,
        yPercent: 10,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Scroll parallax on portrait frame
      if (photoRef.current && sectionRef.current) {
        gsap.to(photoRef.current, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToSurprise = () => {
    const target = document.getElementById('countdown');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden bg-[#050505] py-16 lg:py-20"
    >
      {/* Subtle moving burgundy & crimson light beams */}
      <div
        ref={beam1Ref}
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(178,13,45,0.22)_0%,rgba(36,7,16,0.12)_45%,transparent_72%)] blur-2xl"
      />
      <div
        ref={beam2Ref}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(197,138,138,0.14)_0%,rgba(36,7,16,0.25)_48%,transparent_74%)] blur-2xl"
      />

      <div className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Column: Editorial Typography */}
        <div ref={contentRef} className="lg:col-span-7 flex flex-col items-start text-left">
          <div className="hero-stagger flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#C58A8A] mb-6">
            <span>10 December 2026</span>
            <span aria-hidden="true">·</span>
            <span>A Special World Made for OG</span>
          </div>

          <h1 className="hero-stagger font-serif-editorial text-[clamp(2.85rem,6.5vw,5.75rem)] leading-[0.96] font-medium tracking-tight text-white text-balance">
            <span className="block text-xl sm:text-2xl md:text-3xl tracking-[0.28em] uppercase text-[#E8D6C3] mb-4 font-sans-luxury font-normal">
              Happy Birthday
            </span>
            <span className="block tracking-[0.06em] uppercase text-white">
              Dattaraj
            </span>
          </h1>

          <div className="hero-stagger w-20 h-[1px] bg-gradient-to-r from-[#B20D2D] via-[#C58A8A] to-transparent my-7" />

          <p className="hero-stagger font-serif-editorial italic text-2xl sm:text-3xl text-[#E8D6C3] max-w-xl leading-snug mb-10">
            “To the person who makes my world beautiful.”
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-5">
            <MagneticButton onClick={scrollToSurprise} variant="crimson">
              <span>Discover Your Surprise</span>
              <ChevronDown className="w-4 h-4" />
            </MagneticButton>
          </div>
        </div>

        {/* Right Column: Featured Personal Couple Portrait */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div
            ref={photoRef}
            className="hero-stagger relative w-full max-w-[440px] aspect-[4/5] rounded-2xl overflow-hidden border border-[#C58A8A]/30 bg-[#140509] shadow-[0_30px_80px_-20px_rgba(178,13,45,0.4)]"
          >
            <img
              src={heroPhotoUrl}
              alt="Dattaraj and his love standing beside a white BMW motorcycle holding red roses"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_25%] photo-grade-cinema transition-transform duration-700 hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/15 to-transparent"
            />
            <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C58A8A] mb-1">
                  Dedicated to
                </p>
                <p className="font-serif-editorial text-2xl text-white">
                  My Forever OG
                </p>
              </div>
              <span className="text-xs tracking-[0.16em] uppercase text-[#E8D6C3]/80">
                10 · 12 · 2026
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
