import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getTargetTimeLeft(): TimeLeft {
  const now = new Date();
  // Target: 10 December 2026 00:00:00 local time
  const target = new Date(2026, 11, 10, 0, 0, 0);
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, arrived: false };
}

const DigitBox: React.FC<{ value: number; label: string }> = ({ value, label }) => {
  const digitRef = useRef<HTMLSpanElement>(null);
  const formatted = String(value).padStart(2, '0');

  useEffect(() => {
    if (!digitRef.current) return;
    gsap.fromTo(
      digitRef.current,
      { y: -8, opacity: 0.55 },
      { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' },
    );
  }, [formatted]);

  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 sm:px-6 rounded-2xl border border-[#C58A8A]/20 bg-gradient-to-b from-[#240710]/45 to-[#050505]/90">
      <span
        ref={digitRef}
        className="font-serif-editorial text-5xl sm:text-6xl md:text-7xl font-medium text-white tabular-nums tracking-tight leading-none"
      >
        {formatted}
      </span>
      <span className="mt-3 text-[11px] tracking-[0.24em] uppercase text-[#C58A8A]">
        {label}
      </span>
    </div>
  );
};

export const CountdownSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTargetTimeLeft());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(getTargetTimeLeft());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.countdown-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="countdown"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 bg-[#050505]"
    >
      <div className="max-w-5xl mx-auto text-center">
        <p className="countdown-reveal text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
          10 December 2026 · Local Time
        </p>

        <h2 className="countdown-reveal font-serif-editorial text-3xl sm:text-5xl font-medium text-white text-balance mb-12">
          {timeLeft.arrived
            ? "The Day We've Been Waiting For."
            : 'Counting Every Heartbeat Until Your Day'}
        </h2>

        {timeLeft.arrived ? (
          <div className="countdown-reveal py-12 px-8 rounded-2xl border border-[#B20D2D]/45 bg-gradient-to-br from-[#240710]/70 via-[#0c0407] to-[#050505]">
            <p className="font-serif-editorial italic text-3xl sm:text-5xl text-[#E8D6C3] mb-3">
              Happy Birthday, Dattaraj.
            </p>
            <p className="text-sm text-[#C58A8A] tracking-[0.18em] uppercase">
              Today belongs entirely to you, OG
            </p>
          </div>
        ) : (
          <div className="countdown-reveal grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <DigitBox value={timeLeft.days} label="Days" />
            <DigitBox value={timeLeft.hours} label="Hours" />
            <DigitBox value={timeLeft.minutes} label="Minutes" />
            <DigitBox value={timeLeft.seconds} label="Seconds" />
          </div>
        )}
      </div>
    </section>
  );
};
