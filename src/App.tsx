/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  DEFAULT_EXPERIENCE_DATA,
  ExperienceData,
  StoryMemory,
} from './types/experience';
import { IntroSequence } from './components/IntroSequence';
import { RosePetalsCanvas } from './components/RosePetalsCanvas';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CountdownSection } from './components/CountdownSection';
import { OurStorySection } from './components/OurStorySection';
import { PhotoGallerySection } from './components/PhotoGallerySection';
import { ReasonsSection } from './components/ReasonsSection';
import { LoveLetterSection } from './components/LoveLetterSection';
import { VoiceNoteSection } from './components/VoiceNoteSection';
import { BirthdayCakeSection } from './components/BirthdayCakeSection';
import { MysteryGiftSection } from './components/MysteryGiftSection';
import { FinaleSection } from './components/FinaleSection';
import { MusicPlayer } from './components/MusicPlayer';
import { PersonalizeDrawer } from './components/PersonalizeDrawer';

const STORAGE_KEY = 'og_birthday_experience_v1';

function loadSavedData(): ExperienceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_EXPERIENCE_DATA;
    const parsed = JSON.parse(raw) as Partial<ExperienceData>;
    const migratedVoiceUrl =
      parsed.voiceNoteUrl &&
      parsed.voiceNoteUrl.includes('19.27.18_7472a09b')
        ? DEFAULT_EXPERIENCE_DATA.voiceNoteUrl
        : parsed.voiceNoteUrl || DEFAULT_EXPERIENCE_DATA.voiceNoteUrl;
    return {
      ...DEFAULT_EXPERIENCE_DATA,
      ...parsed,
      voiceNoteUrl: migratedVoiceUrl,
      memories: parsed.memories?.length
        ? parsed.memories
        : DEFAULT_EXPERIENCE_DATA.memories,
      gallery: parsed.gallery?.length
        ? parsed.gallery
        : DEFAULT_EXPERIENCE_DATA.gallery,
      reasons: parsed.reasons?.length
        ? parsed.reasons
        : DEFAULT_EXPERIENCE_DATA.reasons,
    };
  } catch {
    return DEFAULT_EXPERIENCE_DATA;
  }
}

export default function App() {
  const [enteredWorld, setEnteredWorld] = useState(false);
  const [musicAutoStart, setMusicAutoStart] = useState(false);
  const [isVoiceNotePlaying, setIsVoiceNotePlaying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [data, setData] = useState<ExperienceData>(() => loadSavedData());

  useEffect(() => {
    try {
      // Avoid writing ephemeral blob: URLs to localStorage
      const safeToPersist: ExperienceData = {
        ...data,
        songUrl: data.songUrl.startsWith('blob:')
          ? DEFAULT_EXPERIENCE_DATA.songUrl
          : data.songUrl,
        voiceNoteUrl: data.voiceNoteUrl.startsWith('blob:')
          ? DEFAULT_EXPERIENCE_DATA.voiceNoteUrl
          : data.voiceNoteUrl,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeToPersist));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [data]);

  const handleEnterWorld = () => {
    setEnteredWorld(true);
    setMusicAutoStart(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleUpdateMemory = (id: string, patch: Partial<StoryMemory>) => {
    setData((prev) => ({
      ...prev,
      memories: prev.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const handleUpdateLetter = (patch: {
    letterGreeting?: string;
    letterBody?: string;
    letterClosing?: string;
    letterSignature?: string;
  }) => {
    setData((prev) => ({ ...prev, ...patch }));
  };

  const handleResetDefaults = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData(DEFAULT_EXPERIENCE_DATA);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E8D6C3] selection:bg-[#B20D2D] selection:text-white">
      {!enteredWorld && <IntroSequence onEnterWorld={handleEnterWorld} />}

      {enteredWorld && (
        <>
          <RosePetalsCanvas intensity="subtle" />
          <Navbar onOpenPersonalize={() => setDrawerOpen(true)} />

          <main>
            <HeroSection heroPhotoUrl={data.heroPhotoUrl} />
            <CountdownSection />
            <OurStorySection
              memories={data.memories}
              onUpdateMemory={handleUpdateMemory}
            />
            <PhotoGallerySection frames={data.gallery} />
            <ReasonsSection reasons={data.reasons} />
            <LoveLetterSection
              greeting={data.letterGreeting}
              body={data.letterBody}
              closing={data.letterClosing}
              signature={data.letterSignature}
              onUpdateLetter={handleUpdateLetter}
            />
            <VoiceNoteSection
              voiceNoteUrl={data.voiceNoteUrl}
              voiceNoteTitle={data.voiceNoteTitle}
              onPlayingChange={setIsVoiceNotePlaying}
            />
            <BirthdayCakeSection />
            <MysteryGiftSection
              giftTitle={data.giftTitle}
              giftMessage={data.giftMessage}
            />
            <FinaleSection />
          </main>

          <footer className="border-t border-[#C58A8A]/12 bg-[#050505] py-8 px-5 sm:px-8">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs tracking-[0.18em] uppercase text-[#C58A8A]/70">
              <span>A Special World Made for OG · 10 December 2026</span>
              <span>Crafted Exclusively for Dattaraj</span>
            </div>
          </footer>
        </>
      )}

      <MusicPlayer
        songUrl={data.songUrl}
        songTitle={data.songTitle}
        shouldAutoStart={musicAutoStart}
        isDucked={isVoiceNotePlaying}
      />

      <PersonalizeDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        data={data}
        onChangeData={setData}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
