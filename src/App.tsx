import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExperienceCanvas } from './components/ExperienceCanvas';
import { TitleScreen } from './components/TitleScreen';
import { ExperienceHUD } from './components/ExperienceHUD';
import { PhoneCallOverlay } from './components/PhoneCallOverlay';
import { SnackBasketModal } from './components/SnackBasketModal';
import { LimousineMusicSystem } from './components/LimousineMusicSystem';
import { FinalLetterModal } from './components/FinalLetterModal';
import { PauseModal } from './components/PauseModal';
import { AudioEngine } from './audio/AudioManager';
import {
  addCollectedHearts,
  advanceSceneState,
  calculateJourneyCompletion,
  createInitialProgress,
  getSceneIndex,
} from './game/journeyRules';
import { DialoguePrompt, JourneyProgressState, SceneId } from './game/types';
import { INITIAL_TRACKS, MusicTrack } from './music/playlistData';

export default function App() {
  const [progress, setProgress] = useState<JourneyProgressState>(() => {
    const base = createInitialProgress();
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return { ...base, mode: 'playing' };
    }
    return base;
  });

  // Sub-phase within scenes
  const [subPhase, setSubPhase] = useState<string>('intro');
  const [basketModalOpen, setBasketModalOpen] = useState(false);
  const [holdingHands, setHoldingHands] = useState(false);
  const [nearRayaAtViewpoint, setNearRayaAtViewpoint] = useState(false);
  const [bouquetGiven, setBouquetGiven] = useState(false);
  const [hugActive, setHugActive] = useState(false);
  const [donutStopActive, setDonutStopActive] = useState(false);
  const [billboardZoom, setBillboardZoom] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Heart game HUD state
  const [sessionHearts, setSessionHearts] = useState(0);
  const [heartGameProgress, setHeartGameProgress] = useState(0);
  const [heartGameMagnet, setHeartGameMagnet] = useState(false);
  const [heartGameSpeed, setHeartGameSpeed] = useState(78);

  // Movie elapsed
  const [movieElapsedSec, setMovieElapsedSec] = useState(0);
  const [movieDurationSec, setMovieDurationSec] = useState(60);

  // Music Infotainment State
  const [tracks, setTracks] = useState<MusicTrack[]>(INITIAL_TRACKS);
  const [currentTrackId, setCurrentTrackId] = useState<string>('hi-iktara');
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicMinimized, setMusicMinimized] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [trackElapsed, setTrackElapsed] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [favourites, setFavourites] = useState<string[]>(['kn-anisuthide', 'hi-iktara', 'ac-khat-inspiration']);
  const [queueIds, setQueueIds] = useState<string[]>(['kn-anisuthide', 'pa-lover', 'en-until-i-found-you']);

  // Mobile / Touch refs for 3D loop
  const mobileLaneTriggerRef = useRef<{ dir: -1 | 1; seq: number }>({ dir: 1, seq: 0 });
  const mobileAccelRef = useRef<'up' | 'down' | 'none'>('none');
  const mobileMagnetTriggerRef = useRef(0);
  const mobileWalkRef = useRef({ x: 0, y: 0 });

  const audioRef = useRef<AudioEngine | null>(null);
  if (!audioRef.current && typeof window !== 'undefined') {
    audioRef.current = new AudioEngine();
  }

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) ?? tracks[0],
    [tracks, currentTrackId]
  );

  // Sync body[data-state] for accessibility & testability
  useEffect(() => {
    document.body.dataset.state = progress.mode;
  }, [progress.mode]);

  // Sync audio ducking & volume
  useEffect(() => {
    const engine = audioRef.current;
    if (!engine) return;
    const isSoftScene =
      progress.currentScene === 'aurora' || progress.currentScene === 'highway-billboard';
    engine.setSettings({
      musicEnabled: progress.musicEnabled,
      ambientEnabled: progress.ambientEnabled,
      musicVolume: progress.musicVolume,
      ambientVolume: progress.ambientVolume,
      duckFactor: isSoftScene ? 0.52 : 1.0,
    });
    engine.setSceneAmbience(progress.currentScene);
  }, [
    progress.musicEnabled,
    progress.ambientEnabled,
    progress.musicVolume,
    progress.ambientVolume,
    progress.currentScene,
  ]);

  // Gentle auto-transition to peaceful Aurora soundtrack when Aurora begins
  useEffect(() => {
    if (progress.currentScene === 'aurora' && musicPlaying) {
      const auroraTrack = tracks.find((t) => t.id === 'amb-aurora-veil');
      if (auroraTrack && currentTrackId !== auroraTrack.id) {
        setCurrentTrackId(auroraTrack.id);
        setTrackElapsed(0);
        audioRef.current?.startTrack(auroraTrack, 0);
      }
    }
  }, [progress.currentScene, musicPlaying, tracks, currentTrackId]);

  // Track progress timer
  useEffect(() => {
    if (!musicPlaying) return;
    const id = window.setInterval(() => {
      setTrackElapsed((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeat) {
            audioRef.current?.startTrack(currentTrack, 0);
            return 0;
          }
          return currentTrack.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [musicPlaying, currentTrack, repeat]);

  // Dispose audio on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  const goToScene = useCallback((scene: SceneId, initialSubPhase = 'intro') => {
    setProgress((p) => advanceSceneState(p, scene));
    setSubPhase(initialSubPhase);
    setDonutStopActive(false);
    setBillboardZoom(false);
    setBasketModalOpen(false);
    if (scene === 'limo-interior') {
      setMusicOpen(true);
      setMusicMinimized(false);
    }
    if (scene === 'heart-game') {
      setSessionHearts(0);
      setHeartGameProgress(0);
    }
    if (scene !== 'viewpoint') {
      setNearRayaAtViewpoint(false);
    }
    if (scene === 'bouquet') {
      setBouquetGiven(false);
      setHugActive(false);
    }
  }, []);

  const handleStart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    audioRef.current?.unlock();
    audioRef.current?.playPhoneRing();
    setProgress((p) => ({
      ...p,
      mode: 'playing',
      currentScene: 'apartment',
    }));
    setSubPhase('intro');
  }, []);

  const handleRestart = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress({ ...fresh, mode: 'playing' });
    setSubPhase('intro');
    setHoldingHands(false);
    setBouquetGiven(false);
    setHugActive(false);
    setDonutStopActive(false);
    setBillboardZoom(false);
    setSessionHearts(0);
    setHeartGameProgress(0);
    setMovieElapsedSec(0);
    setBasketModalOpen(false);
    setMusicOpen(false);
    setMusicMinimized(true);
    audioRef.current?.unlock();
    audioRef.current?.playPhoneRing();
  }, []);

  // Global keyboard shortcuts (Enter/Space on Title, Esc/P Pause, E Hold Hands)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (progress.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleStart();
      } else if (
        (progress.mode === 'playing' || progress.mode === 'paused') &&
        (e.code === 'Escape' || e.code === 'KeyP')
      ) {
        e.preventDefault();
        setProgress((p) => ({
          ...p,
          mode: p.mode === 'playing' ? 'paused' : 'playing',
        }));
      } else if (
        progress.mode === 'playing' &&
        progress.currentScene === 'viewpoint' &&
        e.code === 'KeyE' &&
        nearRayaAtViewpoint &&
        !holdingHands
      ) {
        setHoldingHands(true);
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, heldHandsAtViewpoint: true },
        }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [progress.mode, progress.currentScene, nearRayaAtViewpoint, holdingHands, handleStart]);

  // Music Handlers
  const handleSelectTrack = useCallback(
    (trackId: string) => {
      const tr = tracks.find((t) => t.id === trackId);
      if (!tr) return;
      audioRef.current?.unlock();
      setCurrentTrackId(tr.id);
      setTrackElapsed(0);
      setMusicPlaying(true);
      audioRef.current?.startTrack(tr, 0);
    },
    [tracks]
  );

  const handleTogglePlay = useCallback(() => {
    audioRef.current?.unlock();
    if (musicPlaying) {
      setMusicPlaying(false);
      audioRef.current?.pauseTrack();
    } else {
      setMusicPlaying(true);
      audioRef.current?.startTrack(currentTrack, trackElapsed);
    }
  }, [musicPlaying, currentTrack, trackElapsed]);

  const handleNextTrack = useCallback(() => {
    if (queueIds.length > 0) {
      const [nextId, ...rest] = queueIds;
      setQueueIds(rest);
      handleSelectTrack(nextId);
      return;
    }
    if (shuffle) {
      const idx = Math.floor(Math.random() * tracks.length);
      handleSelectTrack(tracks[idx].id);
      return;
    }
    const curIdx = tracks.findIndex((t) => t.id === currentTrackId);
    const next = tracks[(curIdx + 1) % tracks.length];
    handleSelectTrack(next.id);
  }, [queueIds, shuffle, tracks, currentTrackId, handleSelectTrack]);

  useEffect(() => {
    if (musicPlaying && !repeat && trackElapsed >= currentTrack.durationSec) {
      handleNextTrack();
    }
  }, [musicPlaying, repeat, trackElapsed, currentTrack.durationSec, handleNextTrack]);

  const handlePrevTrack = useCallback(() => {
    const curIdx = tracks.findIndex((t) => t.id === currentTrackId);
    const prev = tracks[(curIdx - 1 + tracks.length) % tracks.length];
    handleSelectTrack(prev.id);
  }, [tracks, currentTrackId, handleSelectTrack]);

  const handleRandomSong = useCallback(() => {
    const pool = tracks.filter((t) => t.id !== currentTrackId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? tracks[0];
    handleSelectTrack(pick.id);
  }, [tracks, currentTrackId, handleSelectTrack]);

  const handleAddLocalTrack = useCallback(
    (file: File) => {
      const objectUrl = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const newTrack: MusicTrack = {
        id: `local-${Date.now()}`,
        title: cleanName,
        artist: 'Your Personal Upload',
        language: 'Acoustic',
        categoryId: 'acoustic',
        durationSec: 220,
        moodNote: 'Loaded directly inside the limousine',
        palette: ['#1D4ED8', '#E5C158'],
        synthProfile: { tempoBpm: 76, keyNotes: [60, 64, 67, 71, 72], style: 'acoustic-guitar' },
        spotifySearchUrl: `https://open.spotify.com/search/${encodeURIComponent(cleanName)}`,
        youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanName)}`,
        isLocalUpload: true,
        localObjectUrl: objectUrl,
      };
      setTracks((prev) => [newTrack, ...prev]);
      setCurrentTrackId(newTrack.id);
      setTrackElapsed(0);
      setMusicPlaying(true);
      audioRef.current?.startTrack(newTrack, 0);
    },
    []
  );

  // Scene Dialogue & Action Handler
  const handleHudAction = useCallback(
    (actionId: string) => {
      audioRef.current?.unlock();
      if (actionId === 'apt-call') {
        audioRef.current?.playPhoneRing();
        setSubPhase('calling');
      } else if (actionId === 'apt-next') {
        goToScene('limo-invite', 'ask-1');
      } else if (actionId === 'invite-yes-1') {
        setSubPhase('ask-2');
      } else if (actionId === 'invite-sure-hint') {
        setSubPhase('ask-1-hint');
      } else if (actionId === 'invite-yes-2') {
        setSubPhase('boarding');
        audioRef.current?.playHeartCollect(true);
        setProgress((p) => addCollectedHearts(p, 5));
      } else if (actionId === 'invite-tell-more') {
        setSubPhase('ask-2-more');
      } else if (actionId === 'enter-limo') {
        goToScene('limo-interior', 'basket');
      } else if (actionId === 'open-basket') {
        setBasketModalOpen(true);
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, openedBasket: true },
        }));
      } else if (actionId === 'open-playlist') {
        setMusicOpen(true);
        setMusicMinimized(false);
      } else if (actionId === 'start-bengaluru') {
        setMusicMinimized(true);
        goToScene('bengaluru-drive', 'metro');
      } else if (actionId === 'bengaluru-donut-prompt') {
        setSubPhase('donut-ask');
      } else if (actionId === 'donut-yes') {
        setDonutStopActive(true);
        setSubPhase('donut-collected');
        setProgress((p) => ({
          ...addCollectedHearts(p, 4),
          unlocked: { ...p.unlocked, donutStopCompleted: true },
        }));
      } else if (actionId === 'pasta-ask') {
        setDonutStopActive(false);
        setSubPhase('pasta-stop');
      } else if (actionId === 'pasta-yes') {
        setProgress((p) => ({
          ...addCollectedHearts(p, 4),
          unlocked: { ...p.unlocked, pastaStopCompleted: true },
        }));
        setSubPhase('pasta-done');
      } else if (actionId === 'go-billboard') {
        goToScene('highway-billboard', 'approach');
      } else if (actionId === 'billboard-look-raya') {
        setBillboardZoom(true);
        setSubPhase('raya-smile');
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, sawBillboard: true },
        }));
      } else if (actionId === 'go-heart-game') {
        goToScene('heart-game', 'play');
      } else if (actionId === 'go-sunflower') {
        goToScene('sunflower-road', 'line-1');
      } else if (actionId === 'sf-line-2') {
        setSubPhase('line-2');
      } else if (actionId === 'sf-line-3') {
        setSubPhase('line-3');
      } else if (actionId === 'go-viewpoint') {
        goToScene('viewpoint', 'explore');
      } else if (actionId === 'hold-hands') {
        setHoldingHands(true);
        audioRef.current?.playHeartCollect(false);
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, heldHandsAtViewpoint: true },
        }));
      } else if (actionId === 'go-aurora') {
        goToScene('aurora', 'line-1');
      } else if (actionId === 'aurora-line-2') {
        setSubPhase('line-2');
      } else if (actionId === 'aurora-line-3') {
        setSubPhase('line-3');
      } else if (actionId === 'aurora-wish') {
        audioRef.current?.playShootingStarChime();
        setSubPhase('wish');
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, wishedOnShootingStar: true },
        }));
      } else if (actionId === 'go-amphitheatre') {
        goToScene('amphitheatre', 'watching');
      } else if (actionId === 'go-bouquet') {
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, watchedShortFilm: true },
        }));
        goToScene('bouquet', 'line-1');
      } else if (actionId === 'bouquet-line-2') {
        setSubPhase('line-2');
      } else if (actionId === 'bouquet-line-3') {
        setSubPhase('line-3');
      } else if (actionId === 'give-flowers') {
        setBouquetGiven(true);
        audioRef.current?.playHeartCollect(true);
        setSubPhase('received');
      } else if (actionId === 'warm-hug') {
        setHugActive(true);
        setSubPhase('hugged');
        setProgress((p) => ({
          ...addCollectedHearts(p, 10),
          unlocked: { ...p.unlocked, receivedBouquet: true },
        }));
      } else if (actionId === 'go-final-letter') {
        goToScene('final-letter', 'letter');
      }
    },
    [goToScene]
  );

  // Current Dialogue Prompt derived cleanly from scene + subPhase
  const activeDialogue: DialoguePrompt | null = useMemo(() => {
    const s = progress.currentScene;
    if (s === 'apartment') {
      if (subPhase === 'intro') {
        return {
          id: 'apt-intro',
          speaker: 'Narrator',
          text: 'Some evenings deserve more than a simple hello...',
          subtext: 'Vizzy is waiting outside DS & Jacks beside the black limousine.',
          actions: [{ id: 'apt-call', label: 'Call Raya ❤️' }],
        };
      }
      if (subPhase === 'calling') {
        return {
          id: 'apt-calling',
          speaker: 'DS & Jacks · Entrance',
          text: 'Answer the incoming call from Raya, and watch her step outside.',
          subtext: 'Notice her soft pink cheek blush and her four ear piercings catching the entrance lights.',
        };
      }
      return {
        id: 'apt-arrived',
        speaker: 'Vizzy',
        text: '"Well... someone just made my entire evening beautiful."',
        actions: [{ id: 'apt-next', label: 'Walk to the Limousine' }],
      };
    }

    if (s === 'limo-invite') {
      if (subPhase === 'ask-1' || subPhase === 'ask-1-hint') {
        return {
          id: 'invite-1',
          speaker: 'Vizzy',
          text: '"Raya, would you like to come on a little drive with me?"',
          subtext:
            subPhase === 'ask-1-hint'
              ? 'Trust me — there is Elachi chai, donuts, and a starry surprise waiting.'
              : undefined,
          actions: [
            { id: 'invite-yes-1', label: "YES, LET'S GO ❤️" },
            { id: 'invite-sure-hint', label: 'ARE YOU SURE?', variant: 'secondary' },
          ],
        };
      }
      if (subPhase === 'ask-2' || subPhase === 'ask-2-more') {
        return {
          id: 'invite-2',
          speaker: 'Vizzy',
          text: '"Are you really sure, Raya? I\'ve planned an entire evening just for you."',
          subtext:
            subPhase === 'ask-2-more'
              ? 'We are driving through Bengaluru, past Namma Metro, out to sunflowers, Rajani’s Viewpoint, and an open-air cinema.'
              : undefined,
          actions: [
            { id: 'invite-yes-2', label: "YES, I'M SURE ❤️" },
            { id: 'invite-tell-more', label: 'TELL ME MORE', variant: 'secondary' },
          ],
        };
      }
      return {
        id: 'boarding',
        speaker: 'Narrator',
        text: 'The limousine headlights glow softly as Vizzy opens the door for Raya.',
        actions: [{ id: 'enter-limo', label: 'Step Inside the Limousine ❤️' }],
      };
    }

    if (s === 'limo-interior') {
      return {
        id: 'interior-basket',
        speaker: 'Vizzy',
        text: '"I remembered the important things. Your favourite chai, your favourite donuts, and a whole evening with me."',
        subtext: "Click the basket on the table (or button below) and pick tonight's first song!",
        actions: [
          { id: 'open-basket', label: 'Open Snack Basket 🍩☕' },
          { id: 'open-playlist', label: "Pick Our First Song 🎵", variant: 'secondary' },
          { id: 'start-bengaluru', label: 'Start Bengaluru Drive' },
        ],
      };
    }

    if (s === 'bengaluru-drive') {
      if (subPhase === 'metro') {
        return {
          id: 'blr-metro',
          speaker: 'Bengaluru City Drive',
          text: 'Cruising beneath the elevated Namma Metro line past Land Rover Marqland & Shakti Auto Cars.',
          subtext: 'Look right for the Range Rover, Velar & Defender showrooms and Elachi Chai Corner.',
          actions: [{ id: 'bengaluru-donut-prompt', label: 'Slow Down Near Donut Boutique' }],
        };
      }
      if (subPhase === 'donut-ask') {
        return {
          id: 'blr-donut-ask',
          speaker: 'Vizzy',
          text: '"Raya, should we get some donuts?"',
          subtext: 'Always donuts over bagels.',
          actions: [
            { id: 'donut-yes', label: 'Yes! Get the Donut Box 🍩' },
            { id: 'pasta-ask', label: 'Keep Driving', variant: 'secondary' },
          ],
        };
      }
      if (subPhase === 'donut-collected') {
        return {
          id: 'blr-donut-done',
          speaker: 'Narrator',
          text: 'Vizzy hops out, collects a warm ribboned donut box, and returns to the limousine.',
          actions: [{ id: 'pasta-ask', label: 'Continue Past Trattoria' }],
        };
      }
      if (subPhase === 'pasta-stop') {
        return {
          id: 'blr-pasta',
          speaker: 'Vizzy',
          text: '"There is a cosy pasta place right ahead — want a quick pasta dinner surprise before the highway?"',
          actions: [
            { id: 'pasta-yes', label: 'Share a Quick Pasta Bowl 🍝' },
            { id: 'go-billboard', label: 'Head to the Highway', variant: 'secondary' },
          ],
        };
      }
      return {
        id: 'blr-pasta-done',
        speaker: 'Raya & Vizzy',
        text: '"Warm pasta, city lights, and the open highway just ahead."',
        actions: [{ id: 'go-billboard', label: 'Drive Onto the Highway' }],
      };
    }

    if (s === 'highway-billboard') {
      if (subPhase === 'approach') {
        return {
          id: 'hoarding-look',
          speaker: 'Highway Hoarding',
          text: '"Rajani, You are my favourite road ❤️❤️"',
          subtext: 'The limousine slows gently beneath the golden billboard glow.',
          actions: [{ id: 'billboard-look-raya', label: 'Look at Raya Smiling ❤️' }],
        };
      }
      return {
        id: 'hoarding-raya',
        speaker: 'Vizzy',
        text: '"Yeah... I meant every word."',
        actions: [{ id: 'go-heart-game', label: 'Play Little Moments Road Game ❤️' }],
      };
    }

    if (s === 'heart-game') {
      return {
        id: 'hg-bar',
        text: 'Collect floating hearts along the expressway — watch for rare golden hearts!',
        actions: [{ id: 'go-sunflower', label: 'Continue to Sunflower Road' }],
      };
    }

    if (s === 'sunflower-road') {
      if (subPhase === 'line-1') {
        return {
          id: 'sf-1',
          speaker: 'Vizzy',
          text: '"Rajani, you know what?"',
          subtext: 'Raya gazes out the window at swaying sunflowers and lavender fields.',
          actions: [{ id: 'sf-line-2', label: 'Continue' }],
        };
      }
      if (subPhase === 'line-2') {
        return {
          id: 'sf-2',
          speaker: 'Vizzy',
          text: '"You\'re my favourite road."',
          actions: [{ id: 'sf-line-3', label: 'Continue' }],
        };
      }
      return {
        id: 'sf-3',
        speaker: 'Vizzy',
        text: '"Not because of where it takes me, but because every journey becomes beautiful when you\'re beside me."',
        actions: [{ id: 'go-viewpoint', label: "Arrive at RAJANI'S VIEWPOINT" }],
      };
    }

    if (s === 'viewpoint') {
      return {
        id: 'vp-explore',
        speaker: "RAJANI'S VIEWPOINT",
        text: holdingHands
          ? 'Walking hand in hand toward the wooden sunset deck.'
          : 'Walk Vizzy with WASD (drag mouse to look). Raya follows beside you — approach her to hold hands!',
        actions: [
          ...(!holdingHands ? [{ id: 'hold-hands', label: 'HOLD HER HAND ❤️ [E]', variant: 'secondary' as const }] : []),
          { id: 'go-aurora', label: 'Stay Until Sunset Turns to Stars ✨' },
        ],
      };
    }

    if (s === 'aurora') {
      if (subPhase === 'line-1') {
        return {
          id: 'au-1',
          speaker: 'Vizzy',
          text: '"Somewhere between these stars and this silence..."',
          subtext: 'Tip: Click any shooting star streaking across the sky to make a wish!',
          actions: [
            { id: 'aurora-line-2', label: 'Continue' },
            { id: 'aurora-wish', label: 'Wish on a Shooting Star 🌠', variant: 'secondary' },
          ],
        };
      }
      if (subPhase === 'line-2') {
        return {
          id: 'au-2',
          speaker: 'Vizzy',
          text: '"I found my favourite place."',
          actions: [{ id: 'aurora-line-3', label: 'Continue' }],
        };
      }
      if (subPhase === 'wish') {
        return {
          id: 'au-wish',
          speaker: 'Shooting Star Wish',
          text: '"If I could wish for one thing tonight, it would be more evenings like this with you."',
          actions: [{ id: 'go-amphitheatre', label: 'Drive to Open-Air Amphitheatre' }],
        };
      }
      return {
        id: 'au-3',
        speaker: 'Vizzy',
        text: '"It\'s wherever you are."',
        actions: [
          { id: 'aurora-wish', label: 'Wish on a Shooting Star 🌠', variant: 'secondary' },
          { id: 'go-amphitheatre', label: 'Drive to Open-Air Amphitheatre' },
        ],
      };
    }

    if (s === 'amphitheatre') {
      return {
        id: 'amp-watch',
        speaker: 'Open-Air Amphitheatre',
        text: 'Sitting side by side under warm lanterns while our one-minute animated story plays.',
        subtext:
          movieElapsedSec >= movieDurationSec - 1
            ? 'The short film has ended — Vizzy quietly stands up with a surprise...'
            : 'Watch the animated couple story on screen above Vizzy & Raya.',
        actions: [
          {
            id: 'go-bouquet',
            label: movieElapsedSec >= movieDurationSec - 1 ? 'See What Vizzy Brought ❤️' : 'Continue to Surprise',
          },
        ],
      };
    }

    if (s === 'bouquet') {
      if (subPhase === 'line-1') {
        return {
          id: 'bq-1',
          speaker: 'Vizzy',
          text: '"Raya, I know this isn\'t a real date..."',
          actions: [{ id: 'bouquet-line-2', label: 'Continue' }],
        };
      }
      if (subPhase === 'line-2') {
        return {
          id: 'bq-2',
          speaker: 'Vizzy',
          text: '"But I wanted to give you an evening that feels a little more special."',
          actions: [{ id: 'bouquet-line-3', label: 'Continue' }],
        };
      }
      if (subPhase === 'line-3') {
        return {
          id: 'bq-3',
          speaker: 'Vizzy',
          text: '"Because you deserve beautiful little moments too."',
          actions: [{ id: 'give-flowers', label: 'GIVE HER THE FLOWERS ❤️' }],
        };
      }
      if (subPhase === 'received') {
        return {
          id: 'bq-4',
          speaker: 'Raya & Vizzy',
          text: 'Sunflowers, lavender, and royal-blue blooms wrapped in satin ribbon — Raya beams with joy!',
          actions: [{ id: 'warm-hug', label: 'Share a Warm Hug ❤️' }],
        };
      }
      return {
        id: 'bq-5',
        speaker: 'Narrator',
        text: 'Beneath the aurora and warm lanterns, one last handwritten letter awaits.',
        actions: [{ id: 'go-final-letter', label: 'Read Letter For Raya ❤️' }],
      };
    }

    return null;
  }, [progress.currentScene, subPhase, holdingHands, movieElapsedSec, movieDurationSec]);

  const stageCallbacks = useMemo(
    () => ({
      onHeartCollect: (regular: number, golden: number) => {
        audioRef.current?.playHeartCollect(golden > 0);
        setSessionHearts((s) => s + regular + golden * 5);
        setProgress((p) => addCollectedHearts(p, regular, golden));
      },
      onHeartGameProgress: (
        distRatio: number,
        magnetActive: boolean,
        speedKmh: number
      ) => {
        setHeartGameProgress(distRatio);
        setHeartGameMagnet(magnetActive);
        setHeartGameSpeed(speedKmh);
      },
      onHeartGameFinished: () => {
        goToScene('sunflower-road', 'line-1');
      },
      onClickSnackBasket: () => {
        setBasketModalOpen(true);
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, openedBasket: true },
        }));
      },
      onClickShootingStar: () => {
        audioRef.current?.playShootingStarChime();
        setSubPhase('wish');
        setProgress((p) => ({
          ...p,
          unlocked: { ...p.unlocked, wishedOnShootingStar: true },
        }));
      },
      onViewpointHandRange: (near: boolean) => {
        setNearRayaAtViewpoint(near);
      },
      onViewpointDeckReached: () => {
        // Gentle encouragement when reaching railing
      },
      onMovieTimeUpdate: (elapsed: number, duration: number) => {
        setMovieElapsedSec(elapsed);
        setMovieDurationSec(duration);
      },
      onWebglFallback: (reason: string) => {
        setWebglError(reason);
      },
    }),
    [goToScene]
  );

  const completionPct = useMemo(() => calculateJourneyCompletion(progress), [progress]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#070B1A]">
      {/* Persistent 3D World Canvas */}
      <ExperienceCanvas
        sceneId={progress.currentScene}
        mode={progress.mode}
        quality={progress.quality}
        subPhase={subPhase}
        holdingHands={holdingHands}
        bouquetGiven={bouquetGiven}
        hugActive={hugActive}
        donutStopActive={donutStopActive}
        billboardZoom={billboardZoom}
        mobileLaneTriggerRef={mobileLaneTriggerRef}
        mobileAccelRef={mobileAccelRef}
        mobileMagnetTriggerRef={mobileMagnetTriggerRef}
        mobileWalkRef={mobileWalkRef}
        callbacks={stageCallbacks}
      />

      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B1A] p-6 text-center">
          <div className="max-w-md rounded-2xl border border-[#D4AF37]/40 bg-[#0B1533] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#FDE68A] mb-2">
              The Longest Drive To You
            </h2>
            <p className="text-sm text-[#CBD5E1]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Title Screen */}
      {progress.mode === 'title' && <TitleScreen onStart={handleStart} />}

      {/* Active Gameplay HUD */}
      {progress.mode === 'playing' && (
        <ExperienceHUD
          sceneId={progress.currentScene}
          heartsCollected={progress.heartsCollected}
          sessionHearts={sessionHearts}
          goldenUnlocked={progress.unlocked.goldenHeartUnlocked}
          quality={progress.quality}
          musicEnabled={progress.musicEnabled}
          ambientEnabled={progress.ambientEnabled}
          dialogue={activeDialogue}
          heartGameProgress={heartGameProgress}
          heartGameMagnet={heartGameMagnet}
          heartGameSpeed={heartGameSpeed}
          nearRayaAtViewpoint={nearRayaAtViewpoint}
          holdingHands={holdingHands}
          movieElapsedSec={movieElapsedSec}
          movieDurationSec={movieDurationSec}
          onAction={handleHudAction}
          onToggleMusicDrawer={() => {
            setMusicOpen(true);
            setMusicMinimized((m) => !m);
          }}
          onToggleMusicMute={() =>
            setProgress((p) => ({ ...p, musicEnabled: !p.musicEnabled }))
          }
          onToggleAmbient={() =>
            setProgress((p) => ({ ...p, ambientEnabled: !p.ambientEnabled }))
          }
          onToggleQuality={() =>
            setProgress((p) => ({
              ...p,
              quality: p.quality === 'high' ? 'low' : 'high',
            }))
          }
          onPause={() => setProgress((p) => ({ ...p, mode: 'paused' }))}
          onMobileLane={(dir) => {
            mobileLaneTriggerRef.current = {
              dir,
              seq: mobileLaneTriggerRef.current.seq + 1,
            };
          }}
          onMobileAccel={(state) => {
            mobileAccelRef.current = state;
          }}
          onMobileMagnet={() => {
            mobileMagnetTriggerRef.current += 1;
          }}
          onMobileWalk={(x, y) => {
            mobileWalkRef.current = { x, y };
          }}
        />
      )}

      {/* Scene 1 Animated Phone Call Overlay */}
      {progress.mode === 'playing' &&
        progress.currentScene === 'apartment' &&
        subPhase === 'calling' && (
          <PhoneCallOverlay
            answered={progress.unlocked.answeredCall}
            onAnswer={() => {
              audioRef.current?.unlock();
              setProgress((p) => ({
                ...p,
                unlocked: { ...p.unlocked, answeredCall: true },
              }));
              window.setTimeout(() => {
                setSubPhase('raya-walks');
              }, 1600);
            }}
          />
        )}

      {/* Scene 2/3 Limousine Snack Basket Modal */}
      <SnackBasketModal
        open={basketModalOpen}
        chaiTasted={progress.unlocked.chaiTasted}
        onSipChai={() => {
          if (!progress.unlocked.chaiTasted) {
            audioRef.current?.playHeartCollect(false);
            setProgress((p) => ({
              ...addCollectedHearts(p, 3),
              unlocked: { ...p.unlocked, chaiTasted: true },
            }));
          }
        }}
        onClose={() => setBasketModalOpen(false)}
      />

      {/* Limousine Infotainment Music System (persists across scenes from Limo onward) */}
      {progress.mode === 'playing' &&
        (musicOpen || getSceneIndex(progress.currentScene) >= getSceneIndex('limo-interior')) && (
          <LimousineMusicSystem
            open={musicOpen}
            minimized={musicMinimized}
            onToggleMinimize={() => {
              setMusicOpen(true);
              setMusicMinimized((m) => !m);
            }}
            onCloseDrawer={() => setMusicMinimized(true)}
            sceneId={progress.currentScene}
            tracks={tracks}
            currentTrack={currentTrack}
            isPlaying={musicPlaying}
            elapsedSec={trackElapsed}
            shuffle={shuffle}
            repeat={repeat}
            volume={progress.musicVolume}
            favourites={favourites}
            queueIds={queueIds}
            showFirstSongGreeting={progress.currentScene === 'limo-interior'}
            onSelectTrack={handleSelectTrack}
            onTogglePlay={handleTogglePlay}
            onNext={handleNextTrack}
            onPrev={handlePrevTrack}
            onRandomSong={handleRandomSong}
            onToggleShuffle={() => setShuffle((s) => !s)}
            onToggleRepeat={() => setRepeat((r) => !r)}
            onChangeVolume={(vol) => setProgress((p) => ({ ...p, musicVolume: vol }))}
            onSeek={(sec) => {
              setTrackElapsed(sec);
              if (musicPlaying) audioRef.current?.startTrack(currentTrack, sec);
            }}
            onToggleFavourite={(id) =>
              setFavourites((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              )
            }
            onAddToQueue={(id) => setQueueIds((prev) => [...prev, id])}
            onRemoveFromQueue={(idx) =>
              setQueueIds((prev) => prev.filter((_, i) => i !== idx))
            }
            onAddLocalTrack={handleAddLocalTrack}
          />
        )}

      {/* Pause Modal */}
      <PauseModal
        open={progress.mode === 'paused'}
        currentScene={progress.currentScene}
        highestSceneIndex={progress.highestSceneIndex}
        quality={progress.quality}
        ambientVolume={progress.ambientVolume}
        onResume={() => setProgress((p) => ({ ...p, mode: 'playing' }))}
        onSelectScene={(sceneId) => {
          const defaultSub: Record<SceneId, string> = {
            apartment: 'intro',
            'limo-invite': 'ask-1',
            'limo-interior': 'basket',
            'bengaluru-drive': 'metro',
            'highway-billboard': 'approach',
            'heart-game': 'play',
            'sunflower-road': 'line-1',
            viewpoint: 'explore',
            aurora: 'line-1',
            amphitheatre: 'watching',
            bouquet: 'line-1',
            'final-letter': 'letter',
          };
          setProgress((p) => ({ ...p, mode: 'playing' }));
          goToScene(sceneId, defaultSub[sceneId]);
        }}
        onToggleQuality={() =>
          setProgress((p) => ({
            ...p,
            quality: p.quality === 'high' ? 'low' : 'high',
          }))
        }
        onChangeAmbientVolume={(v) => setProgress((p) => ({ ...p, ambientVolume: v }))}
        onRestart={handleRestart}
      />

      {/* Final Handwritten Letter Overlay */}
      {progress.mode === 'gameover' && (
        <FinalLetterModal
          heartsCollected={progress.heartsCollected}
          completionPercent={completionPct}
          onRestart={handleRestart}
        />
      )}
    </main>
  );
}
