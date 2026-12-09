import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, MailOpen, Pencil } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface LoveLetterSectionProps {
  greeting: string;
  body: string;
  closing: string;
  signature: string;
  onUpdateLetter: (patch: {
    letterGreeting?: string;
    letterBody?: string;
    letterClosing?: string;
    letterSignature?: string;
  }) => void;
}

export const LoveLetterSection: React.FC<LoveLetterSectionProps> = ({
  greeting,
  body,
  closing,
  signature,
  onUpdateLetter,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [draftGreeting, setDraftGreeting] = useState(greeting);
  const [draftBody, setDraftBody] = useState(body);
  const [draftClosing, setDraftClosing] = useState(closing);
  const [draftSignature, setDraftSignature] = useState(signature);

  const letterCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftGreeting(greeting);
    setDraftBody(body);
    setDraftClosing(closing);
    setDraftSignature(signature);
  }, [greeting, body, closing, signature]);

  useEffect(() => {
    if (!isOpen || !letterCardRef.current) return;
    const paragraphs = letterCardRef.current.querySelectorAll('.letter-line-reveal');
    gsap.fromTo(
      paragraphs,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.16,
        delay: 0.45,
        ease: 'power2.out',
      },
    );
  }, [isOpen]);

  const handleSave = () => {
    onUpdateLetter({
      letterGreeting: draftGreeting,
      letterBody: draftBody,
      letterClosing: draftClosing,
      letterSignature: draftSignature,
    });
    setIsEditing(false);
  };

  const paragraphs = body.split('\n\n').filter(Boolean);

  return (
    <section
      id="letter"
      className={`relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 transition-colors duration-1000 overflow-hidden ${
        isOpen
          ? 'bg-gradient-to-b from-[#16040a] via-[#240710]/70 to-[#050505]'
          : 'bg-[#050505]'
      }`}
    >
      {/* Dynamic ambient lighting when envelope opens */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] rounded-full transition-opacity duration-1000 ${
          isOpen ? 'opacity-100' : 'opacity-25'
        } bg-[radial-gradient(circle,rgba(197,138,138,0.16)_0%,rgba(178,13,45,0.12)_42%,transparent_72%)]`}
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <p className="text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
          Sealed for Dattaraj · Private Note
        </p>
        <h2 className="font-serif-editorial text-3xl sm:text-5xl font-medium text-white text-balance mb-12">
          A Letter Written From the Heart
        </h2>

        {/* Interactive Layered Envelope Stage */}
        {!isOpen ? (
          <div className="flex flex-col items-center">
            <div
              onClick={() => setIsOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsOpen(true);
                }
              }}
              aria-label="Open sealed love letter envelope"
              className="group relative w-full max-w-[440px] h-[280px] sm:h-[310px] perspective-1200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A] rounded-xl"
            >
              {/* Envelope Back Body */}
              <div className="relative w-full h-full rounded-xl border border-[#C58A8A]/35 bg-gradient-to-br from-[#240710] via-[#17040a] to-[#0b0205] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)] overflow-hidden transition-transform duration-500 group-hover:-translate-y-1.5">
                {/* Inner parchment peek */}
                <div className="absolute inset-x-5 top-4 h-32 rounded-t-lg bg-[#E8D6C3] opacity-90 shadow-inner transition-transform duration-500 group-hover:-translate-y-2" />

                {/* Left & Right side folds */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#1a050c]"
                  style={{
                    clipPath: 'polygon(0 0, 50% 52%, 0 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#150409]"
                  style={{
                    clipPath: 'polygon(100% 0, 50% 52%, 100% 100%)',
                  }}
                />

                {/* Bottom fold */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#240710] to-[#1c050d] border-t border-[#C58A8A]/20"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
                  }}
                />

                {/* Top Triangular Flap */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[56%] origin-top transition-transform duration-500 group-hover:[transform:rotateX(22deg)] bg-gradient-to-b from-[#2c0914] to-[#1d050c] border-b border-[#C58A8A]/30"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  }}
                />

                {/* Crimson Wax Seal */}
                <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#B20D2D] via-[#8c0922] to-[#4f0413] border border-[#E8D6C3]/40 shadow-[0_8px_24px_rgba(0,0,0,0.75)] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <span className="font-serif-editorial italic text-lg text-[#E8D6C3] tracking-wider">
                    OG
                  </span>
                </div>

                <div className="absolute bottom-5 inset-x-0 text-center">
                  <span className="text-[11px] tracking-[0.24em] uppercase text-[#E8D6C3]/80">
                    For Dattaraj · Tap Seal to Open
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <MagneticButton onClick={() => setIsOpen(true)} variant="rosegold">
                <MailOpen className="w-4 h-4" />
                <span>Open Love Letter</span>
              </MagneticButton>
            </div>
          </div>
        ) : (
          /* Opened Handwritten Luxury Parchment Note */
          <div
            ref={letterCardRef}
            className="relative max-w-2xl mx-auto text-left rounded-2xl border border-[#C58A8A]/40 bg-gradient-to-b from-[#f5eadc] via-[#efe0cc] to-[#e6d2ba] text-[#1c080e] p-7 sm:p-12 shadow-[0_35px_90px_-20px_rgba(178,13,45,0.45)] animate-[fadeIn_0.6s_ease-out]"
          >
            {/* Subtle inner hairline border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-xl border border-[#8e0922]/20"
            />

            <div className="relative z-10 flex items-center justify-between gap-4 pb-5 mb-6 border-b border-[#8e0922]/15">
              <span className="text-[11px] tracking-[0.22em] uppercase text-[#7a1127]">
                10 December 2026 · Personal Note
              </span>

              <div className="flex items-center gap-3">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.15em] uppercase text-[#7a1127] hover:text-[#050505] cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Note</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B20D2D] text-white text-[11px] tracking-[0.15em] uppercase cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>Save</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsOpen(false);
                  }}
                  className="text-[11px] tracking-[0.15em] uppercase text-[#5c3640] hover:text-[#050505] cursor-pointer"
                >
                  Fold Envelope
                </button>
              </div>
            </div>

            {isEditing ? (
              <div className="relative z-10 space-y-4">
                <input
                  type="text"
                  value={draftGreeting}
                  onChange={(e) => setDraftGreeting(e.target.value)}
                  aria-label="Letter greeting"
                  className="w-full bg-white/60 border border-[#8e0922]/25 rounded-lg px-4 py-2 font-serif-editorial text-2xl text-[#1c080e] focus:outline-none focus:border-[#B20D2D]"
                />
                <textarea
                  rows={8}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  aria-label="Letter body"
                  className="w-full bg-white/60 border border-[#8e0922]/25 rounded-lg px-4 py-3 font-serif-editorial text-lg leading-relaxed text-[#1c080e] focus:outline-none focus:border-[#B20D2D]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={draftClosing}
                    onChange={(e) => setDraftClosing(e.target.value)}
                    aria-label="Letter closing"
                    className="bg-white/60 border border-[#8e0922]/25 rounded-lg px-4 py-2 font-serif-editorial italic text-lg text-[#1c080e] focus:outline-none focus:border-[#B20D2D]"
                  />
                  <input
                    type="text"
                    value={draftSignature}
                    onChange={(e) => setDraftSignature(e.target.value)}
                    aria-label="Letter signature"
                    className="bg-white/60 border border-[#8e0922]/25 rounded-lg px-4 py-2 font-serif-editorial text-xl text-[#7a1127] focus:outline-none focus:border-[#B20D2D]"
                  />
                </div>
              </div>
            ) : (
              <div className="relative z-10 space-y-5">
                <p className="letter-line-reveal font-serif-editorial italic text-2xl sm:text-3xl text-[#7a1127]">
                  {greeting}
                </p>

                {paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="letter-line-reveal font-serif-editorial text-lg sm:text-xl leading-relaxed text-[#230b12]"
                  >
                    {para}
                  </p>
                ))}

                <div className="letter-line-reveal pt-4">
                  <p className="font-serif-editorial italic text-lg text-[#4a202c]">
                    {closing}
                  </p>
                  <p className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#7a1127] mt-1">
                    {signature}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
