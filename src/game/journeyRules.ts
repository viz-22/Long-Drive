import type { JourneyProgressState, SceneId, SceneMetadata, UnlockedMoments } from './types';

export const SCENE_ORDER: SceneId[] = [
  'apartment',
  'limo-invite',
  'limo-interior',
  'bengaluru-drive',
  'highway-billboard',
  'heart-game',
  'sunflower-road',
  'viewpoint',
  'aurora',
  'amphitheatre',
  'bouquet',
  'final-letter',
];

export const SCENE_METADATA: Record<SceneId, SceneMetadata> = {
  apartment: {
    id: 'apartment',
    chapterNumber: 1,
    title: 'DS & Jacks',
    subtitle: 'Where the evening begins',
    locationLabel: 'DS & Jacks · Bengaluru',
    suggestedMusicMood: 'Soft romantic Hindi & Kannada',
    suggestedCategory: 'hindi',
  },
  'limo-invite': {
    id: 'limo-invite',
    chapterNumber: 2,
    title: 'The Invitation',
    subtitle: 'A midnight-blue ride awaits',
    locationLabel: 'DS & Jacks Driveway',
    suggestedMusicMood: 'Soft romantic Hindi & Kannada',
    suggestedCategory: 'kannada',
  },
  'limo-interior': {
    id: 'limo-interior',
    chapterNumber: 3,
    title: 'Inside the Limousine',
    subtitle: 'Elachi chai, donuts & our playlist',
    locationLabel: 'Luxury Limousine Cabin',
    suggestedMusicMood: 'Romantic acoustic & personal picks',
    suggestedCategory: 'acoustic',
  },
  'bengaluru-drive': {
    id: 'bengaluru-drive',
    chapterNumber: 4,
    title: 'Bengaluru City Drive',
    subtitle: 'Beneath Namma Metro & city lights',
    locationLabel: 'Bengaluru · Cunningham & Yelahanka',
    suggestedMusicMood: 'Upbeat Punjabi & English',
    suggestedCategory: 'punjabi',
  },
  'highway-billboard': {
    id: 'highway-billboard',
    chapterNumber: 5,
    title: 'The Highway Hoarding',
    subtitle: 'A message written in golden light',
    locationLabel: 'Bengaluru Outskirts Highway',
    suggestedMusicMood: 'Romantic Hindi',
    suggestedCategory: 'hindi',
  },
  'heart-game': {
    id: 'heart-game',
    chapterNumber: 6,
    title: 'Little Moments Collected',
    subtitle: 'Three lanes of glowing memories',
    locationLabel: 'Expressway · Heart Run',
    suggestedMusicMood: 'Upbeat Punjabi & English',
    suggestedCategory: 'english',
  },
  'sunflower-road': {
    id: 'sunflower-road',
    chapterNumber: 7,
    title: 'Sunflower & Lavender Road',
    subtitle: 'Golden petals in the evening breeze',
    locationLabel: 'Countryside Valley Road',
    suggestedMusicMood: 'Acoustic & Kannada',
    suggestedCategory: 'acoustic',
  },
  viewpoint: {
    id: 'viewpoint',
    chapterNumber: 8,
    title: "Rajani's Viewpoint",
    subtitle: 'Walking hand in hand at sunset',
    locationLabel: "RAJANI'S VIEWPOINT",
    suggestedMusicMood: 'Atmospheric English & instrumental',
    suggestedCategory: 'english',
  },
  aurora: {
    id: 'aurora',
    chapterNumber: 9,
    title: 'Aurora & Shooting Stars',
    subtitle: 'Under green, blue & violet skies',
    locationLabel: "RAJANI'S VIEWPOINT · Night",
    suggestedMusicMood: 'Soft ambient music',
    suggestedCategory: 'ambient',
  },
  amphitheatre: {
    id: 'amphitheatre',
    chapterNumber: 10,
    title: 'The Open-Air Amphitheatre',
    subtitle: 'Our one-minute animated story',
    locationLabel: 'Hilltop Open-Air Cinema',
    suggestedMusicMood: 'Emotional romantic songs',
    suggestedCategory: 'hindi',
  },
  bouquet: {
    id: 'bouquet',
    chapterNumber: 11,
    title: 'The Bouquet',
    subtitle: 'Sunflowers, lavender & royal blue',
    locationLabel: 'Amphitheatre Steps',
    suggestedMusicMood: 'Intimate acoustic ballad',
    suggestedCategory: 'acoustic',
  },
  'final-letter': {
    id: 'final-letter',
    chapterNumber: 12,
    title: 'A Letter For Raya',
    subtitle: 'For my favourite girl, Raya',
    locationLabel: 'Under the Aurora',
    suggestedMusicMood: "Vizzy's Acoustic Love Letter",
    suggestedCategory: 'acoustic',
  },
};

export function createInitialUnlocked(): UnlockedMoments {
  return {
    answeredCall: false,
    openedBasket: false,
    chaiTasted: false,
    donutStopCompleted: false,
    pastaStopCompleted: false,
    sawBillboard: false,
    goldenHeartUnlocked: false,
    heldHandsAtViewpoint: false,
    wishedOnShootingStar: false,
    watchedShortFilm: false,
    receivedBouquet: false,
  };
}

export function createInitialProgress(): JourneyProgressState {
  return {
    mode: 'title',
    currentScene: 'apartment',
    highestSceneIndex: 0,
    heartsCollected: 0,
    goldenHeartsCollected: 0,
    heartGameBest: 0,
    unlocked: createInitialUnlocked(),
    quality: 'high',
    musicEnabled: true,
    ambientEnabled: true,
    musicVolume: 0.65,
    ambientVolume: 0.45,
  };
}

export function getSceneIndex(scene: SceneId): number {
  return SCENE_ORDER.indexOf(scene);
}

export function getNextScene(scene: SceneId): SceneId | null {
  const idx = getSceneIndex(scene);
  if (idx < 0 || idx >= SCENE_ORDER.length - 1) return null;
  return SCENE_ORDER[idx + 1];
}

export function calculateJourneyCompletion(state: JourneyProgressState): number {
  const sceneIdx = Math.max(getSceneIndex(state.currentScene), state.highestSceneIndex);
  const sceneRatio = sceneIdx / (SCENE_ORDER.length - 1);
  const momentKeys = Object.keys(state.unlocked) as Array<keyof UnlockedMoments>;
  const unlockedCount = momentKeys.reduce((acc, k) => acc + (state.unlocked[k] ? 1 : 0), 0);
  const momentRatio = unlockedCount / momentKeys.length;
  const pct = Math.round((sceneRatio * 0.7 + momentRatio * 0.3) * 100);
  return Math.min(100, Math.max(0, state.currentScene === 'final-letter' ? 100 : pct));
}

export function formatHeartsCounter(count: number): string {
  const safe = Math.max(0, Math.round(count));
  return String(safe).padStart(3, '0');
}

export function advanceSceneState(
  state: JourneyProgressState,
  targetScene: SceneId
): JourneyProgressState {
  const targetIdx = getSceneIndex(targetScene);
  return {
    ...state,
    currentScene: targetScene,
    highestSceneIndex: Math.max(state.highestSceneIndex, targetIdx),
    mode: targetScene === 'final-letter' ? 'gameover' : state.mode,
  };
}

export function addCollectedHearts(
  state: JourneyProgressState,
  regularDelta: number,
  goldenDelta = 0
): JourneyProgressState {
  const nextHearts = Math.max(0, state.heartsCollected + regularDelta + goldenDelta * 5);
  const nextGolden = Math.max(0, state.goldenHeartsCollected + goldenDelta);
  return {
    ...state,
    heartsCollected: nextHearts,
    goldenHeartsCollected: nextGolden,
    heartGameBest: Math.max(state.heartGameBest, nextHearts),
    unlocked: {
      ...state.unlocked,
      goldenHeartUnlocked: state.unlocked.goldenHeartUnlocked || goldenDelta > 0,
    },
  };
}
