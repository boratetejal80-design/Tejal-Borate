export type PhotoGrade = 'cinema' | 'noir' | 'champagne' | 'burgundy';

export interface StoryMemory {
  id: string;
  chapter: string;
  dateLabel: string;
  title: string;
  caption: string;
  imageUrl: string;
  objectPosition: string;
  grade: PhotoGrade;
}

export interface GalleryFrame {
  id: string;
  title: string;
  caption: string;
  dateLabel: string;
  imageUrl: string;
  objectPosition: string;
  grade: PhotoGrade;
  spanClass: string;
  aspectClass: string;
}

export interface LoveReason {
  id: string;
  index: string;
  title: string;
  preview: string;
  message: string;
}

export interface ExperienceData {
  heroPhotoUrl: string;
  songTitle: string;
  songSubtitle: string;
  songUrl: string;
  voiceNoteTitle: string;
  voiceNoteUrl: string;
  memories: StoryMemory[];
  gallery: GalleryFrame[];
  reasons: LoveReason[];
  letterGreeting: string;
  letterBody: string;
  letterClosing: string;
  letterSignature: string;
  giftTitle: string;
  giftMessage: string;
}

export const DEFAULT_COUPLE_PHOTO =
  '/assets/aistudio/WhatsApp_Image_2026-12-09_at_17.22.13_9ade9d85.jpeg';

export const DEFAULT_SONG_URL =
  '/assets/aistudio/WhatsApp_Audio_2026-12-09_at_18.08.46_50f44572.mp4';

export const DEFAULT_VOICE_NOTE_URL =
  '/assets/aistudio/WhatsApp_Audio_2026-12-09_at_20.37.22_9944843f.mp4';

export const DEFAULT_EXPERIENCE_DATA: ExperienceData = {
  heroPhotoUrl: DEFAULT_COUPLE_PHOTO,
  songTitle: 'Varoon — Our Song',
  songSubtitle: 'Romantic Score for OG',
  songUrl: DEFAULT_SONG_URL,
  voiceNoteTitle: 'A Whisper Meant Only for You',
  voiceNoteUrl: DEFAULT_VOICE_NOTE_URL,
  memories: [
    {
      id: 'mem-1',
      chapter: '01. The Beginning',
      dateLabel: 'First Chapter',
      title: 'The Day Everything Shifted',
      caption:
        'Before I even realized it, your voice became my favorite calm and your presence became the place I always wanted to return to.',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '50% 22%',
      grade: 'cinema',
    },
    {
      id: 'mem-2',
      chapter: '02. Open Roads',
      dateLabel: 'Golden Miles',
      title: 'Rides With Nowhere to Rush',
      caption:
        'Every highway, quiet turn, and wind-swept evening feels infinite when my hand rests on your shoulder and you are leading the way.',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '76% 46%',
      grade: 'burgundy',
    },
    {
      id: 'mem-3',
      chapter: '03. Little Gestures',
      dateLabel: 'Unspoken Care',
      title: 'Flowers & Quiet Promises',
      caption:
        'You never needed grand speeches to show how deeply you care—it lives in every small detail you remember without being asked.',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '58% 60%',
      grade: 'champagne',
    },
    {
      id: 'mem-4',
      chapter: '04. Side by Side',
      dateLabel: 'Through Every Season',
      title: 'Your Arm Around My World',
      caption:
        'In crowded rooms and quiet moments alike, standing beside you feels like standing inside a promise that never wavers.',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '46% 26%',
      grade: 'noir',
    },
    {
      id: 'mem-5',
      chapter: '05. The Name',
      dateLabel: 'Forever Yours',
      title: 'Why You Will Always Be My OG',
      caption:
        'One of one. Original in how you love, fierce in how you protect, and endlessly gentle with the heart you hold.',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '40% 18%',
      grade: 'cinema',
    },
    {
      id: 'mem-6',
      chapter: '06. December Tenth',
      dateLabel: '10 December 2026',
      title: 'Every Tomorrow Ahead of Us',
      caption:
        'Here is to another year of your laughter, your dreams taking flight, and every unforgettable chapter still waiting to be lived together.',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '50% 42%',
      grade: 'champagne',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Us Against the Quiet Road',
      caption: 'White shirt, green trees, and the ease of belonging right where we stood.',
      dateLabel: 'Frame 01 · Full Portrait',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '50% 30%',
      grade: 'cinema',
      spanClass: 'md:col-span-7 md:row-span-2',
      aspectClass: 'aspect-[4/5] md:aspect-auto md:min-h-[540px]',
    },
    {
      id: 'gal-2',
      title: 'The Closest Smile',
      caption: 'A frame of pure warmth—the way everything softens when you look over.',
      dateLabel: 'Frame 02 · Portrait Study',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '50% 20%',
      grade: 'noir',
      spanClass: 'md:col-span-5',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-3',
      title: 'Red Roses & Open Throttle',
      caption: 'A bouquet held close beside the machine built for long escapes.',
      dateLabel: 'Frame 03 · Detail',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '66% 58%',
      grade: 'champagne',
      spanClass: 'md:col-span-5',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'gal-4',
      title: 'Golden Hour Stillness',
      caption: 'Some afternoons deserve to be framed in rose gold and kept forever.',
      dateLabel: 'Frame 04 · Monochrome',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '44% 35%',
      grade: 'burgundy',
      spanClass: 'md:col-span-4',
      aspectClass: 'aspect-[3/4]',
    },
    {
      id: 'gal-5',
      title: 'The Steady Protector',
      caption: 'The quiet strength in your posture, always looking out before I even ask.',
      dateLabel: 'Frame 05 · Character',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '38% 22%',
      grade: 'cinema',
      spanClass: 'md:col-span-4',
      aspectClass: 'aspect-[3/4]',
    },
    {
      id: 'gal-6',
      title: 'Two Wheels, One Horizon',
      caption: 'Wherever the road bends next, I only ever want to ride it with you.',
      dateLabel: 'Frame 06 · Horizon',
      imageUrl: DEFAULT_COUPLE_PHOTO,
      objectPosition: '78% 45%',
      grade: 'champagne',
      spanClass: 'md:col-span-4',
      aspectClass: 'aspect-[3/4]',
    },
  ],
  reasons: [
    {
      id: 'reason-1',
      index: '01',
      title: 'Your Quiet Strength',
      preview: 'Tap to reveal',
      message:
        'You carry responsibility with calm grace. Whenever the world gets loud, just standing next to you makes everything steady again.',
    },
    {
      id: 'reason-2',
      index: '02',
      title: 'The Way You Look at Me',
      preview: 'Tap to reveal',
      message:
        'Without saying a single word, your eyes make me feel seen, cherished, and completely safe.',
    },
    {
      id: 'reason-3',
      index: '03',
      title: 'Your Unmatched Loyalty',
      preview: 'Tap to reveal',
      message:
        'When you care, you show up completely. There is nothing half-hearted about the love you give, OG.',
    },
    {
      id: 'reason-4',
      index: '04',
      title: 'Our Unfiltered Laughter',
      preview: 'Tap to reveal',
      message:
        'Even on ordinary days, you find a way to turn small moments into memories I replay just to smile.',
    },
    {
      id: 'reason-5',
      index: '05',
      title: 'Your Ambition & Drive',
      preview: 'Tap to reveal',
      message:
        'Watching you chase what matters with integrity and heart makes me prouder of you every single day.',
    },
    {
      id: 'reason-6',
      index: '06',
      title: 'Simply Being You',
      preview: 'Tap to reveal',
      message:
        'No act, no pretense—just Dattaraj. The rarest soul I know, and my favorite person in every lifetime.',
    },
  ],
  letterGreeting: 'My Dearest Dattaraj,',
  letterBody:
    'Happy Birthday to the man who turned ordinary days into my favorite story.\n\nFrom the quiet comfort of your presence to the thrill of every ride and every laugh we share, you have brought a warmth into my life that words barely capture. You are my peace when things feel heavy, my strength when I doubt, and the person my heart chooses without hesitation every single day.\n\nOn this 10th of December, I wish you a year overflowing with health, fearless victories, peace of mind, and every dream you quietly carry. No matter where life takes us, know that you are deeply loved, endlessly admired, and forever my OG.',
  letterClosing: 'With all my heart, today and always,',
  letterSignature: 'Forever Yours',
  giftTitle: 'A Promise Sealed in Rose Gold',
  giftMessage:
    'Inside this box is no ordinary gift—it is my promise to stand beside you through every high and every storm, to celebrate your wins louder than anyone else, and to love you more deeply with every December we share. Happy Birthday, OG.',
};
