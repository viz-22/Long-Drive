export type SceneId =
  | 'apartment'
  | 'limo-invite'
  | 'limo-interior'
  | 'bengaluru-drive'
  | 'highway-billboard'
  | 'heart-game'
  | 'sunflower-road'
  | 'viewpoint'
  | 'aurora'
  | 'amphitheatre'
  | 'bouquet'
  | 'final-letter';

export type GameModeState = 'title' | 'playing' | 'paused' | 'gameover';

export type GraphicsQuality = 'high' | 'low';

export interface SceneMetadata {
  id: SceneId;
  chapterNumber: number;
  title: string;
  subtitle: string;
  locationLabel: string;
  suggestedMusicMood: string;
  suggestedCategory: 'kannada' | 'hindi' | 'punjabi' | 'english' | 'acoustic' | 'ambient';
}

export interface UnlockedMoments {
  answeredCall: boolean;
  openedBasket: boolean;
  chaiTasted: boolean;
  donutStopCompleted: boolean;
  pastaStopCompleted: boolean;
  sawBillboard: boolean;
  goldenHeartUnlocked: boolean;
  heldHandsAtViewpoint: boolean;
  wishedOnShootingStar: boolean;
  watchedShortFilm: boolean;
  receivedBouquet: boolean;
}

export interface JourneyProgressState {
  mode: GameModeState;
  currentScene: SceneId;
  highestSceneIndex: number;
  heartsCollected: number;
  goldenHeartsCollected: number;
  heartGameBest: number;
  unlocked: UnlockedMoments;
  quality: GraphicsQuality;
  musicEnabled: boolean;
  ambientEnabled: boolean;
  musicVolume: number;
  ambientVolume: number;
}

export interface DialoguePrompt {
  id: string;
  speaker?: string;
  text: string;
  subtext?: string;
  actions?: Array<{
    id: string;
    label: string;
    variant?: 'primary' | 'secondary';
  }>;
}
