import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { GalleryFrame } from '../types/experience';

gsap.registerPlugin(ScrollTrigger);

interface PhotoGallerySectionProps {
  frames: GalleryFrame[];
}

const GRADE_CLASS: Record<GalleryFrame['grade'], string> = {
  cinema: 'photo-grade-cinema',
  noir: 'photo-grade-noir',
  champagne: 'photo-grade-champagne',
  burgundy: 'photo-grade-burgundy',
};

export const PhotoGallerySection: React.FC<PhotoGallerySectionProps> = ({ frames }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.gallery-card-item', {
        y: 36,
        opacity: 0,
        duration: 0.9,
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

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % frames.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + frames.length) % frames.length,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, frames.length]);

  const activeFrame = activeIndex !== null ? frames[activeIndex] : null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 bg-[#050505]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
              Curated Frames · Private Archive
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-5xl font-medium text-white text-balance">
              Moments Framed in Rose Gold
            </h2>
          </div>
          <p className="text-sm text-[#E8D6C3]/75 max-w-md leading-relaxed">
            Every photograph holds a quiet story. Click any frame to inspect it in full-screen cinema view, or swap in more photos from Personalize.
          </p>
        </div>

        {/* Asymmetrical Luxury Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
          {frames.map((frame, index) => (
            <button
              key={frame.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`gallery-card-item group relative overflow-hidden rounded-2xl border border-[#C58A8A]/20 bg-[#110407] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A] ${frame.spanClass} ${frame.aspectClass}`}
            >
              <img
                src={frame.imageUrl}
                alt={frame.title}
                referrerPolicy="no-referrer"
                style={{ objectPosition: frame.objectPosition }}
                className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${GRADE_CLASS[frame.grade]}`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-300"
              />

              <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#050505]/70 border border-[#C58A8A]/30 flex items-center justify-center text-[#E8D6C3] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Maximize2 className="w-4 h-4" />
              </div>

              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C58A8A] mb-1">
                  {frame.dateLabel}
                </p>
                <h3 className="font-serif-editorial text-xl sm:text-2xl text-white mb-1">
                  {frame.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#E8D6C3]/80 line-clamp-2">
                  {frame.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activeFrame && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFrame.title}
          className="fixed inset-0 z-50 bg-[#050505]/95 flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between mb-4 text-xs tracking-[0.2em] uppercase text-[#C58A8A]">
              <span>
                {activeFrame.dateLabel} · {activeIndex + 1} / {frames.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="p-2 rounded-full border border-[#C58A8A]/30 text-[#E8D6C3] hover:text-white hover:border-[#C58A8A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full max-h-[72vh] rounded-2xl overflow-hidden border border-[#C58A8A]/25 bg-[#0e0306] flex items-center justify-center">
              <img
                src={activeFrame.imageUrl}
                alt={activeFrame.title}
                referrerPolicy="no-referrer"
                style={{ objectPosition: activeFrame.objectPosition }}
                className={`max-h-[72vh] w-full object-contain ${GRADE_CLASS[activeFrame.grade]}`}
              />

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + frames.length) % frames.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#050505]/80 border border-[#C58A8A]/35 flex items-center justify-center text-white hover:bg-[#B20D2D] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % frames.length)}
                aria-label="Next photograph"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#050505]/80 border border-[#C58A8A]/35 flex items-center justify-center text-white hover:bg-[#B20D2D] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 text-center max-w-2xl">
              <h3 className="font-serif-editorial text-2xl sm:text-3xl text-white mb-1.5">
                {activeFrame.title}
              </h3>
              <p className="text-sm text-[#E8D6C3]/80">{activeFrame.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
