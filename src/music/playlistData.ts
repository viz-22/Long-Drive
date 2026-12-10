export type PlaylistCategoryId =
  | 'kannada'
  | 'hindi'
  | 'punjabi'
  | 'english'
  | 'acoustic'
  | 'ambient';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  language: 'Kannada' | 'Hindi' | 'Punjabi' | 'English' | 'Acoustic' | 'Ambient';
  categoryId: PlaylistCategoryId;
  durationSec: number;
  moodNote: string;
  palette: [string, string];
  // Built-in original Web Audio arrangement profile (plays real synthesized romantic music if no local file is attached)
  synthProfile: {
    tempoBpm: number;
    keyNotes: number[]; // MIDI notes
    style: 'piano' | 'acoustic-guitar' | 'upbeat-groove' | 'ambient-pad';
  };
  // Official external provider metadata (never faked)
  spotifySearchUrl: string;
  youtubeSearchUrl: string;
  spotifyTrackId?: string;
  youtubeVideoId?: string;
  isLocalUpload?: boolean;
  localObjectUrl?: string;
}

export interface PlaylistCategory {
  id: PlaylistCategoryId;
  name: string;
  subtitle: string;
  description: string;
}

export const PLAYLIST_CATEGORIES: PlaylistCategory[] = [
  {
    id: 'kannada',
    name: 'KANNADA – Namma Love',
    subtitle: 'Bengaluru evenings & golden melodies',
    description: 'Warm Kannada love songs for drives under Namma Metro lights.',
  },
  {
    id: 'hindi',
    name: 'HINDI – Dil Se',
    subtitle: 'Timeless Bollywood romance',
    description: 'Heartfelt melodies that turn every highway into a memory.',
  },
  {
    id: 'punjabi',
    name: 'PUNJABI – Ishq Vibes',
    subtitle: 'Velvet beats & late-night rhythm',
    description: 'Smooth Punjabi vibes for cruising through city lights.',
  },
  {
    id: 'english',
    name: 'ENGLISH – Forever',
    subtitle: 'Starlit classics & modern ballads',
    description: 'Soft timeless ballads made for viewpoints and slow dances.',
  },
  {
    id: 'acoustic',
    name: "Vizzy's Acoustic Love Letter",
    subtitle: 'Inspired by intimate acoustic folk ballads like Khat',
    description:
      'Gentle acoustic guitar, warm intimate arrangements, and quiet-evening melodies written for Raya.',
  },
  {
    id: 'ambient',
    name: 'Aurora Sky Instrumentals',
    subtitle: 'Peaceful nocturnal atmospheres',
    description: 'Soft celestial pads & gentle piano for stargazing at Rajani’s Viewpoint.',
  },
];

function makeSearchLinks(title: string, artist: string) {
  const q = encodeURIComponent(`${title} ${artist}`);
  return {
    spotifySearchUrl: `https://open.spotify.com/search/${q}`,
    youtubeSearchUrl: `https://www.youtube.com/results?search_query=${q}`,
  };
}

export const INITIAL_TRACKS: MusicTrack[] = [
  // KANNADA – Namma Love
  {
    id: 'kn-anisuthide',
    title: 'Anisuthide Yaako Indu',
    artist: 'Sonu Nigam · Mungaru Male',
    language: 'Kannada',
    categoryId: 'kannada',
    durationSec: 236,
    moodNote: 'Soft rain & first-love warmth',
    palette: ['#1E3A8A', '#D4AF37'],
    synthProfile: { tempoBpm: 76, keyNotes: [60, 64, 67, 71, 72], style: 'piano' },
    ...makeSearchLinks('Anisuthide Yaako Indu', 'Sonu Nigam'),
  },
  {
    id: 'kn-ninnindale',
    title: 'Ninnindale',
    artist: 'Sonu Nigam · Milana',
    language: 'Kannada',
    categoryId: 'kannada',
    durationSec: 254,
    moodNote: 'Warm Bengaluru twilight melody',
    palette: ['#1D4ED8', '#A78BFA'],
    synthProfile: { tempoBpm: 80, keyNotes: [62, 66, 69, 73, 74], style: 'piano' },
    ...makeSearchLinks('Ninnindale', 'Sonu Nigam Milana'),
  },
  {
    id: 'kn-belageddu',
    title: 'Belageddu',
    artist: 'Vijay Prakash · Kirik Party',
    language: 'Kannada',
    categoryId: 'kannada',
    durationSec: 215,
    moodNote: 'Morning-sunshine smile in song form',
    palette: ['#2563EB', '#F59E0B'],
    synthProfile: { tempoBpm: 92, keyNotes: [64, 68, 71, 75, 76], style: 'acoustic-guitar' },
    ...makeSearchLinks('Belageddu', 'Vijay Prakash Kirik Party'),
  },
  {
    id: 'kn-ondu-malebillu',
    title: 'Ondu Malebillu',
    artist: 'Armaan Malik & Shreya Ghoshal',
    language: 'Kannada',
    categoryId: 'kannada',
    durationSec: 248,
    moodNote: 'A rainbow stretched across the sky',
    palette: ['#312E81', '#EC4899'],
    synthProfile: { tempoBpm: 78, keyNotes: [65, 69, 72, 76, 77], style: 'piano' },
    ...makeSearchLinks('Ondu Malebillu', 'Armaan Malik Shreya Ghoshal'),
  },

  // HINDI – Dil Se
  {
    id: 'hi-iktara',
    title: 'Iktara',
    artist: 'Kavita Seth & Amitabh Bhattacharya',
    language: 'Hindi',
    categoryId: 'hindi',
    durationSec: 253,
    moodNote: 'Acoustic soul for quiet highway miles',
    palette: ['#1E3A8A', '#FBBF24'],
    synthProfile: { tempoBpm: 74, keyNotes: [62, 65, 69, 72, 74], style: 'acoustic-guitar' },
    ...makeSearchLinks('Iktara', 'Kavita Seth Wake Up Sid'),
  },
  {
    id: 'hi-hawayein',
    title: 'Hawayein',
    artist: 'Arijit Singh · Pritam',
    language: 'Hindi',
    categoryId: 'hindi',
    durationSec: 290,
    moodNote: 'Drifting breeze when she looks out the window',
    palette: ['#1E40AF', '#C084FC'],
    synthProfile: { tempoBpm: 72, keyNotes: [60, 63, 67, 70, 72], style: 'piano' },
    ...makeSearchLinks('Hawayein', 'Arijit Singh'),
  },
  {
    id: 'hi-raabta',
    title: 'Raabta',
    artist: 'Arijit Singh · Pritam',
    language: 'Hindi',
    categoryId: 'hindi',
    durationSec: 244,
    moodNote: 'An unspoken bond that needs no distance',
    palette: ['#172554', '#EAB308'],
    synthProfile: { tempoBpm: 82, keyNotes: [64, 67, 71, 74, 76], style: 'piano' },
    ...makeSearchLinks('Raabta', 'Arijit Singh'),
  },
  {
    id: 'hi-shayad',
    title: 'Shayad',
    artist: 'Arijit Singh · Love Aaj Kal',
    language: 'Hindi',
    categoryId: 'hindi',
    durationSec: 247,
    moodNote: 'Gentle longing wrapped in midnight warmth',
    palette: ['#0F172A', '#93C5FD'],
    synthProfile: { tempoBpm: 75, keyNotes: [61, 65, 68, 72, 73], style: 'piano' },
    ...makeSearchLinks('Shayad', 'Arijit Singh'),
  },
  {
    id: 'hi-heeriye',
    title: 'Heeriye',
    artist: 'Jasleen Royal & Arijit Singh',
    language: 'Hindi',
    categoryId: 'hindi',
    durationSec: 194,
    moodNote: 'Warm glow & smiling eyes',
    palette: ['#1E3A8A', '#F472B6'],
    synthProfile: { tempoBpm: 96, keyNotes: [65, 69, 72, 76, 77], style: 'upbeat-groove' },
    ...makeSearchLinks('Heeriye', 'Jasleen Royal Arijit Singh'),
  },

  // PUNJABI – Ishq Vibes
  {
    id: 'pa-khaab',
    title: 'Khaab',
    artist: 'Akhil',
    language: 'Punjabi',
    categoryId: 'punjabi',
    durationSec: 201,
    moodNote: 'Dreaming of every drive together',
    palette: ['#1E293B', '#D4AF37'],
    synthProfile: { tempoBpm: 90, keyNotes: [60, 63, 67, 70, 72], style: 'upbeat-groove' },
    ...makeSearchLinks('Khaab', 'Akhil'),
  },
  {
    id: 'pa-with-you',
    title: 'With You',
    artist: 'AP Dhillon',
    language: 'Punjabi',
    categoryId: 'punjabi',
    durationSec: 155,
    moodNote: 'Smooth late-night Bengaluru cruise',
    palette: ['#0F172A', '#38BDF8'],
    synthProfile: { tempoBpm: 102, keyNotes: [62, 65, 69, 72, 74], style: 'upbeat-groove' },
    ...makeSearchLinks('With You', 'AP Dhillon'),
  },
  {
    id: 'pa-lover',
    title: 'Lover',
    artist: 'Diljit Dosanjh',
    language: 'Punjabi',
    categoryId: 'punjabi',
    durationSec: 191,
    moodNote: 'Playful city-lights energy',
    palette: ['#1D4ED8', '#FDE047'],
    synthProfile: { tempoBpm: 106, keyNotes: [64, 67, 71, 74, 76], style: 'upbeat-groove' },
    ...makeSearchLinks('Lover', 'Diljit Dosanjh'),
  },
  {
    id: 'pa-excuses',
    title: 'Excuses',
    artist: 'AP Dhillon & Gurinder Gill',
    language: 'Punjabi',
    categoryId: 'punjabi',
    durationSec: 176,
    moodNote: 'Neon reflections on dark glass',
    palette: ['#111827', '#818CF8'],
    synthProfile: { tempoBpm: 104, keyNotes: [61, 64, 68, 71, 73], style: 'upbeat-groove' },
    ...makeSearchLinks('Excuses', 'AP Dhillon'),
  },

  // ENGLISH – Forever
  {
    id: 'en-perfect',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    language: 'English',
    categoryId: 'english',
    durationSec: 263,
    moodNote: 'Slow dance under open stars',
    palette: ['#1E3A8A', '#FDE68A'],
    synthProfile: { tempoBpm: 64, keyNotes: [68, 72, 75, 79, 80], style: 'acoustic-guitar' },
    ...makeSearchLinks('Perfect', 'Ed Sheeran'),
  },
  {
    id: 'en-until-i-found-you',
    title: 'Until I Found You',
    artist: 'Stephen Sanchez',
    language: 'English',
    categoryId: 'english',
    durationSec: 177,
    moodNote: 'Vintage waltz glow in the backseat',
    palette: ['#312E81', '#FBBF24'],
    synthProfile: { tempoBpm: 68, keyNotes: [67, 71, 74, 78, 79], style: 'acoustic-guitar' },
    ...makeSearchLinks('Until I Found You', 'Stephen Sanchez'),
  },
  {
    id: 'en-yellow',
    title: 'Yellow',
    artist: 'Coldplay',
    language: 'English',
    categoryId: 'english',
    durationSec: 266,
    moodNote: 'Look at the stars, look how they shine for you',
    palette: ['#172554', '#FACC15'],
    synthProfile: { tempoBpm: 86, keyNotes: [64, 68, 71, 75, 76], style: 'piano' },
    ...makeSearchLinks('Yellow', 'Coldplay'),
  },
  {
    id: 'en-cant-help-falling',
    title: "Can't Help Falling in Love",
    artist: 'Elvis Presley',
    language: 'English',
    categoryId: 'english',
    durationSec: 180,
    moodNote: 'Timeless warmth at the end of every road',
    palette: ['#1E293B', '#E5C158'],
    synthProfile: { tempoBpm: 66, keyNotes: [65, 69, 72, 76, 77], style: 'piano' },
    ...makeSearchLinks("Can't Help Falling in Love", 'Elvis Presley'),
  },

  // SPECIAL PLAYLIST: VIZZY'S ACOUSTIC LOVE LETTER (Inspired by Navjot Ahuja's Khat)
  {
    id: 'ac-khat-inspiration',
    title: 'Khat (Acoustic Inspiration)',
    artist: 'Navjot Ahuja · Love Letter Selection',
    language: 'Acoustic',
    categoryId: 'acoustic',
    durationSec: 218,
    moodNote: 'Intimate acoustic folk ballad — quiet evening together',
    palette: ['#1E1B4B', '#F59E0B'],
    synthProfile: { tempoBpm: 70, keyNotes: [62, 66, 69, 73, 74], style: 'acoustic-guitar' },
    ...makeSearchLinks('Khat', 'Navjot Ahuja'),
  },
  {
    id: 'ac-quiet-evening',
    title: 'Quiet Evening Together (Original Acoustic)',
    artist: "Vizzy's Acoustic Guitar",
    language: 'Acoustic',
    categoryId: 'acoustic',
    durationSec: 195,
    moodNote: 'Gentle fingerpicked six-string warmth for Raya',
    palette: ['#0F172A', '#D4AF37'],
    synthProfile: { tempoBpm: 68, keyNotes: [60, 64, 67, 71, 72], style: 'acoustic-guitar' },
    ...makeSearchLinks('Khat acoustic', 'Navjot Ahuja'),
  },
  {
    id: 'ac-sunflower-letters',
    title: 'Sunflower Letters (Original Folk Ballad)',
    artist: "Vizzy's Acoustic Guitar",
    language: 'Acoustic',
    categoryId: 'acoustic',
    durationSec: 210,
    moodNote: 'Soft chords drifting over golden fields',
    palette: ['#1E3A8A', '#FDE047'],
    synthProfile: { tempoBpm: 72, keyNotes: [64, 67, 71, 74, 76], style: 'acoustic-guitar' },
    ...makeSearchLinks('Acoustic romantic folk guitar', 'instrumental'),
  },

  // AURORA AMBIENT
  {
    id: 'amb-aurora-veil',
    title: 'Northern Veil over Rajani’s Viewpoint',
    artist: 'Nocturne Ensemble (Original Score)',
    language: 'Ambient',
    categoryId: 'ambient',
    durationSec: 240,
    moodNote: 'Peaceful emerald & violet starlight pads',
    palette: ['#064E3B', '#A78BFA'],
    synthProfile: { tempoBpm: 56, keyNotes: [57, 60, 64, 67, 71], style: 'ambient-pad' },
    ...makeSearchLinks('Aurora borealis ambient piano', 'peaceful'),
  },
];

export function formatTimeSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}
