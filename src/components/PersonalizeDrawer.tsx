import React, { useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { ExperienceData } from '../types/experience';

interface PersonalizeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  data: ExperienceData;
  onChangeData: (next: ExperienceData) => void;
  onResetDefaults: () => void;
}

type TabKey = 'photos' | 'letter' | 'reasons' | 'music';

export const PersonalizeDrawer: React.FC<PersonalizeDrawerProps> = ({
  isOpen,
  onClose,
  data,
  onChangeData,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('photos');

  if (!isOpen) return null;

  const handleFileAsDataUrl = (file: File | undefined, cb: (url: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        cb(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personalize Birthday Experience"
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full bg-[#0b0406] border-l border-[#C58A8A]/25 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#C58A8A]/15 flex items-center justify-between">
          <div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#C58A8A]">
              Studio Customizer
            </p>
            <h2 className="font-serif-editorial text-2xl text-white">
              Personalize for Dattaraj
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalization drawer"
            className="p-2 rounded-full border border-[#C58A8A]/25 text-[#E8D6C3] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="px-6 py-3 border-b border-[#C58A8A]/12 flex items-center gap-2 overflow-x-auto">
          {(
            [
              ['photos', 'Photos & Story'],
              ['letter', 'Love Letter & Gift'],
              ['reasons', '6 Reasons'],
              ['music', 'Music'],
            ] as Array<[TabKey, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`px-3.5 py-1.5 rounded-full text-xs tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === key
                  ? 'bg-[#B20D2D] text-white'
                  : 'text-[#C58A8A] hover:text-white bg-[#17060b]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'photos' && (
            <>
              <div className="p-4 rounded-xl border border-[#C58A8A]/20 bg-[#120508] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-[0.16em] uppercase text-[#E8D6C3]">
                    Hero Featured Photo
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C58A8A]/35 text-xs text-[#E8D6C3] hover:border-[#C58A8A] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleFileAsDataUrl(e.target.files?.[0], (url) =>
                          onChangeData({ ...data, heroPhotoUrl: url }),
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs tracking-[0.2em] uppercase text-[#C58A8A]">
                  Gallery Frames (6 Slots)
                </h3>
                {data.gallery.map((frame, idx) => (
                  <div
                    key={frame.id}
                    className="p-4 rounded-xl border border-[#C58A8A]/20 bg-[#120508] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-[#C58A8A]">
                        Gallery Frame {idx + 1}
                      </span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C58A8A]/30 text-[11px] uppercase tracking-wider text-[#E8D6C3] hover:border-[#C58A8A] cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Replace Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleFileAsDataUrl(e.target.files?.[0], (url) => {
                              const nextGallery = data.gallery.map((g) =>
                                g.id === frame.id
                                  ? { ...g, imageUrl: url, objectPosition: '50% 35%' }
                                  : g,
                              );
                              onChangeData({ ...data, gallery: nextGallery });
                            })
                          }
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={frame.title}
                      onChange={(e) => {
                        const nextGallery = data.gallery.map((g) =>
                          g.id === frame.id ? { ...g, title: e.target.value } : g,
                        );
                        onChangeData({ ...data, gallery: nextGallery });
                      }}
                      aria-label={`Gallery frame ${idx + 1} title`}
                      className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                    />
                    <input
                      type="text"
                      value={frame.caption}
                      onChange={(e) => {
                        const nextGallery = data.gallery.map((g) =>
                          g.id === frame.id ? { ...g, caption: e.target.value } : g,
                        );
                        onChangeData({ ...data, gallery: nextGallery });
                      }}
                      aria-label={`Gallery frame ${idx + 1} caption`}
                      className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-xs text-[#E8D6C3] focus:outline-none focus:border-[#C58A8A]"
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'letter' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                  Letter Greeting
                </label>
                <input
                  type="text"
                  value={data.letterGreeting}
                  onChange={(e) =>
                    onChangeData({ ...data, letterGreeting: e.target.value })
                  }
                  className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                />
              </div>
              <div>
                <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                  Letter Body
                </label>
                <textarea
                  rows={7}
                  value={data.letterBody}
                  onChange={(e) =>
                    onChangeData({ ...data, letterBody: e.target.value })
                  }
                  className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-[#E8D6C3] focus:outline-none focus:border-[#C58A8A]"
                />
              </div>
              <div>
                <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                  Mystery Gift Title
                </label>
                <input
                  type="text"
                  value={data.giftTitle}
                  onChange={(e) =>
                    onChangeData({ ...data, giftTitle: e.target.value })
                  }
                  className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                />
              </div>
              <div>
                <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                  Mystery Gift Hidden Message
                </label>
                <textarea
                  rows={4}
                  value={data.giftMessage}
                  onChange={(e) =>
                    onChangeData({ ...data, giftMessage: e.target.value })
                  }
                  className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-[#E8D6C3] focus:outline-none focus:border-[#C58A8A]"
                />
              </div>
            </div>
          )}

          {activeTab === 'reasons' && (
            <div className="space-y-4">
              {data.reasons.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-[#C58A8A]/20 bg-[#120508] space-y-2.5"
                >
                  <span className="text-xs text-[#C58A8A]">Reason {r.index}</span>
                  <input
                    type="text"
                    value={r.title}
                    onChange={(e) => {
                      const next = data.reasons.map((item) =>
                        item.id === r.id ? { ...item, title: e.target.value } : item,
                      );
                      onChangeData({ ...data, reasons: next });
                    }}
                    className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                  />
                  <textarea
                    rows={2}
                    value={r.message}
                    onChange={(e) => {
                      const next = data.reasons.map((item) =>
                        item.id === r.id ? { ...item, message: e.target.value } : item,
                      );
                      onChangeData({ ...data, reasons: next });
                    }}
                    className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-xs text-[#E8D6C3] focus:outline-none focus:border-[#C58A8A]"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'music' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[#C58A8A]/20 bg-[#120508] space-y-4">
                <div>
                  <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                    Background Song Title
                  </label>
                  <input
                    type="text"
                    value={data.songTitle}
                    onChange={(e) =>
                      onChangeData({ ...data, songTitle: e.target.value })
                    }
                    className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                  />
                </div>

                <div>
                  <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                    Replace Background Song (MP3 / MP4 / M4A)
                  </label>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#C58A8A]/35 text-xs uppercase tracking-wider text-[#E8D6C3] hover:border-[#C58A8A] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Local Audio File</span>
                    <input
                      type="file"
                      accept="audio/*,video/mp4"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = URL.createObjectURL(file);
                        onChangeData({
                          ...data,
                          songUrl: url,
                          songTitle: file.name.replace(/\.[^.]+$/, ''),
                        });
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#C58A8A]/20 bg-[#120508] space-y-4">
                <div>
                  <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                    Voice Note Title
                  </label>
                  <input
                    type="text"
                    value={data.voiceNoteTitle}
                    onChange={(e) =>
                      onChangeData({ ...data, voiceNoteTitle: e.target.value })
                    }
                    className="w-full bg-[#050505] border border-[#C58A8A]/25 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C58A8A]"
                  />
                </div>

                <div>
                  <label className="block text-xs tracking-[0.18em] uppercase text-[#C58A8A] mb-2">
                    Replace Voice Note (MP3 / MP4 / M4A)
                  </label>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#C58A8A]/35 text-xs uppercase tracking-wider text-[#E8D6C3] hover:border-[#C58A8A] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Voice Note File</span>
                    <input
                      type="file"
                      accept="audio/*,video/mp4"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = URL.createObjectURL(file);
                        onChangeData({
                          ...data,
                          voiceNoteUrl: url,
                        });
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#C58A8A]/15 flex items-center justify-between gap-4 bg-[#070204]">
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#C58A8A] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#B20D2D] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#930a24] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
