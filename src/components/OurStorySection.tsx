import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Pencil, Upload } from 'lucide-react';
import { StoryMemory } from '../types/experience';

gsap.registerPlugin(ScrollTrigger);

interface OurStorySectionProps {
  memories: StoryMemory[];
  onUpdateMemory: (id: string, patch: Partial<StoryMemory>) => void;
}

const GRADE_CLASS: Record<StoryMemory['grade'], string> = {
  cinema: 'photo-grade-cinema',
  noir: 'photo-grade-noir',
  champagne: 'photo-grade-champagne',
  burgundy: 'photo-grade-burgundy',
};

export const OurStorySection: React.FC<OurStorySectionProps> = ({
  memories,
  onUpdateMemory,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState('');
  const [draftTitle, setDraftTitle] = useState('');

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 65%',
              end: 'bottom 80%',
              scrub: true,
            },
          },
        );
      }

      const items = gsap.utils.toArray<HTMLElement>('.story-memory-row');
      items.forEach((row) => {
        const imgWrap = row.querySelector('.story-img-reveal');
        const textWrap = row.querySelector('.story-text-reveal');

        if (imgWrap) {
          gsap.fromTo(
            imgWrap,
            { clipPath: 'inset(12% 0% 12% 0%)', opacity: 0, scale: 0.96 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              scale: 1,
              duration: 1.05,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 80%',
                once: true,
              },
            },
          );
        }

        if (textWrap) {
          gsap.fromTo(
            textWrap,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 80%',
                once: true,
              },
            },
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const startEditing = (memory: StoryMemory) => {
    setEditingId(memory.id);
    setDraftTitle(memory.title);
    setDraftCaption(memory.caption);
  };

  const saveEdit = (id: string) => {
    onUpdateMemory(id, {
      title: draftTitle.trim() || 'Untitled Memory',
      caption: draftCaption.trim() || '',
    });
    setEditingId(null);
  };

  const handlePhotoUpload = (id: string, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateMemory(id, { imageUrl: reader.result, objectPosition: '50% 35%' });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 bg-gradient-to-b from-[#050505] via-[#0e0407] to-[#050505]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <p className="text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
            Our Timeline · Six Chapters
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl md:text-6xl font-medium text-white text-balance">
            Every Moment With You Is a Memory.
          </h2>
        </div>

        <div className="relative">
          {/* Center vertical timeline rail on desktop, left rail on mobile */}
          <div
            aria-hidden="true"
            className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[1px] bg-[#C58A8A]/15 md:-translate-x-1/2"
          />
          <div
            ref={lineRef}
            aria-hidden="true"
            className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-[#B20D2D] via-[#C58A8A] to-[#B20D2D] origin-top md:-translate-x-1/2"
          />

          <div className="space-y-16 sm:space-y-24">
            {memories.map((memory, index) => {
              const isEven = index % 2 === 0;
              const isEditing = editingId === memory.id;

              return (
                <article
                  key={memory.id}
                  className="story-memory-row relative pl-12 md:pl-0 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center"
                >
                  {/* Diamond Node on Rail */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[11px] md:left-1/2 top-6 md:top-1/2 w-2.5 h-2.5 rotate-45 bg-[#B20D2D] border border-[#E8D6C3] md:-translate-x-1/2 md:-translate-y-1/2 shadow-[0_0_16px_rgba(178,13,45,0.8)]"
                  />

                  {/* Photo Column */}
                  <div
                    className={`story-img-reveal md:col-span-5 ${
                      isEven ? 'md:col-start-1 md:order-1' : 'md:col-start-8 md:order-2'
                    }`}
                  >
                    <div className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#C58A8A]/25 bg-[#120408]">
                      <img
                        src={memory.imageUrl}
                        alt={memory.title}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: memory.objectPosition }}
                        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${GRADE_CLASS[memory.grade]}`}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#050505]/70 via-transparent to-transparent"
                      />
                      <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#050505]/85 border border-[#C58A8A]/35 text-[11px] tracking-[0.12em] uppercase text-[#E8D6C3] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity cursor-pointer hover:border-[#C58A8A]">
                        <Upload className="w-3 h-3" />
                        <span>Replace Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => handlePhotoUpload(memory.id, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Narrative Column */}
                  <div
                    className={`story-text-reveal md:col-span-5 ${
                      isEven
                        ? 'md:col-start-8 md:order-2 md:text-left'
                        : 'md:col-start-1 md:order-1 md:text-right'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-[#C58A8A] mb-3 ${
                        isEven ? 'md:justify-start' : 'md:justify-end'
                      }`}
                    >
                      <span>{memory.chapter}</span>
                      <span aria-hidden="true">·</span>
                      <span>{memory.dateLabel}</span>
                    </div>

                    {isEditing ? (
                      <div className="space-y-3 text-left bg-[#120408] p-4 rounded-xl border border-[#C58A8A]/30">
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          aria-label="Memory title"
                          className="w-full bg-[#050505] border border-[#C58A8A]/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                        />
                        <textarea
                          rows={3}
                          value={draftCaption}
                          onChange={(e) => setDraftCaption(e.target.value)}
                          aria-label="Memory caption"
                          className="w-full bg-[#050505] border border-[#C58A8A]/30 rounded-lg px-3 py-2 text-sm text-[#E8D6C3] focus:outline-none focus:border-[#C58A8A]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 rounded-full text-xs text-[#C58A8A] hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(memory.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B20D2D] text-white text-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-serif-editorial text-2xl sm:text-3xl font-medium text-white mb-3">
                          {memory.title}
                        </h3>
                        <p className="text-sm sm:text-base text-[#E8D6C3]/80 leading-relaxed mb-4">
                          {memory.caption}
                        </p>
                        <button
                          type="button"
                          onClick={() => startEditing(memory)}
                          className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-[#C58A8A]/80 hover:text-[#E8D6C3] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit Caption</span>
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
