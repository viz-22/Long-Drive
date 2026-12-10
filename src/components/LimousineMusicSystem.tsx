import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  Heart,
  ListMusic,
  Minimize2,
  Maximize2,
  ExternalLink,
  Upload,
  Disc3,
  X,
} from 'lucide-react';
import {
  MusicTrack,
  PLAYLIST_CATEGORIES,
  PlaylistCategoryId,
  formatTimeSec,
} from '../music/playlistData';
import { SCENE_METADATA } from '../game/journeyRules';
import { SceneId } from '../game/types';

export interface LimousineMusicSystemProps {
  open: boolean;
  minimized: boolean;
  onToggleMinimize: () => void;
  onCloseDrawer: () => void;
  sceneId: SceneId;
  tracks: MusicTrack[];
  currentTrack: MusicTrack;
  isPlaying: boolean;
  elapsedSec: number;
  shuffle: boolean;
  repeat: boolean;
  volume: number;
  favourites: string[];
  queueIds: string[];
  showFirstSongGreeting: boolean;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRandomSong: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onChangeVolume: (vol: number) => void;
  onSeek: (sec: number) => void;
  onToggleFavourite: (trackId: string) => void;
  onAddToQueue: (trackId: string) => void;
  onRemoveFromQueue: (idx: number) => void;
  onAddLocalTrack: (file: File) => void;
}

export const LimousineMusicSystem: React.FC<LimousineMusicSystemProps> = ({
  open,
  minimized,
  onToggleMinimize,
  onCloseDrawer,
  sceneId,
  tracks,
  currentTrack,
  isPlaying,
  elapsedSec,
  shuffle,
  repeat,
  volume,
  favourites,
  queueIds,
  showFirstSongGreeting,
  onSelectTrack,
  onTogglePlay,
  onNext,
  onPrev,
  onRandomSong,
  onToggleShuffle,
  onToggleRepeat,
  onChangeVolume,
  onSeek,
  onToggleFavourite,
  onAddToQueue,
  onRemoveFromQueue,
  onAddLocalTrack,
}) => {
  const [activeCategory, setActiveCategory] = useState<PlaylistCategoryId | 'favourites' | 'queue'>(
    SCENE_METADATA[sceneId].suggestedCategory
  );
  const [providerNotice, setProviderNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sceneMeta = SCENE_METADATA[sceneId];
  const isFav = favourites.includes(currentTrack.id);

  // Minimized luxury dashboard bar (continues playback!)
  if (!open || minimized) {
    return (
      <div
        data-testid="limo-music-minimized"
        className="fixed top-[74px] left-3 right-3 sm:right-auto sm:w-[340px] lg:top-auto lg:bottom-5 lg:left-5 z-20 pointer-events-auto flex items-center gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#080F26]/95 px-3.5 py-2 shadow-2xl"
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-[#D4AF37]/40"
          style={{
            background: `linear-gradient(135deg, ${currentTrack.palette[0]}, ${currentTrack.palette[1]})`,
          }}
        >
          <Disc3 className={`w-5 h-5 text-[#FDE68A] ${isPlaying ? 'animate-spin' : ''}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#F8F5EE] truncate">{currentTrack.title}</p>
          <p className="text-[11px] text-[#93C5FD] truncate">
            {currentTrack.language} · {isPlaying ? 'Playing in Limousine' : 'Ready to play'}
          </p>
        </div>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="w-9 h-9 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next song"
          className="w-9 h-9 rounded-lg border border-white/15 hover:border-[#D4AF37]/60 text-[#F8F5EE] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleMinimize}
          aria-label="Expand Limousine Music System"
          className="w-9 h-9 rounded-lg border border-[#D4AF37]/40 text-[#E5C158] hover:bg-[#1E3A8A]/60 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const visibleTracks =
    activeCategory === 'favourites'
      ? tracks.filter((t) => favourites.includes(t.id))
      : activeCategory === 'queue'
      ? queueIds
          .map((id) => tracks.find((t) => t.id === id))
          .filter((t): t is MusicTrack => Boolean(t))
      : tracks.filter((t) => t.categoryId === activeCategory);

  const activeCategoryMeta = PLAYLIST_CATEGORIES.find((c) => c.id === activeCategory);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAddLocalTrack(file);
      setProviderNotice(`Added "${file.name}" to your limousine audio library.`);
    }
    e.target.value = '';
  };

  return (
    <section
      aria-label="Limousine Music System"
      data-testid="limo-music-dashboard"
      className="fixed inset-x-3 top-20 sm:inset-x-auto sm:left-6 sm:top-20 z-40 pointer-events-auto w-auto sm:w-[760px] max-w-[96vw] max-h-[60vh] flex flex-col rounded-2xl border border-[#D4AF37]/45 bg-[#070E24]/95 shadow-2xl overflow-hidden"
    >
      {/* Top Luxury Car Infotainment Bezel */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#D4AF37]/25 bg-[#0B173B]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#E5C158]">
            <span>Limousine Infotainment</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{sceneMeta.suggestedMusicMood}</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F8F5EE] truncate">
            {showFirstSongGreeting
              ? "What's our first song tonight, Raya?"
              : 'Our Personal Playlist'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRandomSong}
            className="px-3 py-1.5 rounded-lg border border-[#D4AF37]/40 text-xs font-medium text-[#FDE68A] hover:bg-[#1E3A8A]/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            Random Song
          </button>
          <button
            type="button"
            onClick={onToggleMinimize}
            aria-label="Minimize music player"
            className="p-2 rounded-lg border border-white/15 text-[#CBD5E1] hover:text-white hover:border-[#D4AF37]/50 transition-colors cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close music drawer"
            className="p-2 rounded-lg border border-white/15 text-[#CBD5E1] hover:text-white hover:border-[#D4AF37]/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Dashboard Body */}
      <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
        {/* Left: Now Playing & Transport Controls */}
        <div className="md:col-span-5 p-5 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between gap-4 bg-[#08122E]">
          <div className="flex items-center gap-4">
            {/* Custom Procedural Album Artwork */}
            <div
              className="w-20 h-20 rounded-xl shrink-0 border border-[#D4AF37]/50 flex items-center justify-center relative overflow-hidden shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${currentTrack.palette[0]}, ${currentTrack.palette[1]})`,
              }}
            >
              <svg viewBox="0 0 64 64" className="w-12 h-12 opacity-90">
                <circle cx="32" cy="32" r="24" fill="none" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx="32" cy="32" r="8" fill="#070E24" stroke="#E5C158" strokeWidth="2" />
                <path
                  d="M32 22c-2.5-3.5-8-2.5-8 2 0 4 8 9 8 9s8-5 8-9c0-4.5-5.5-5.5-8-2z"
                  fill="#FDE68A"
                  opacity="0.85"
                />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] uppercase tracking-wider text-[#93C5FD]">
                {currentTrack.language} · {currentTrack.isLocalUpload ? 'Local Audio' : 'Original Limo Score + Official Links'}
              </p>
              <h3 className="font-display text-xl font-semibold text-[#F8F5EE] truncate">
                {currentTrack.title}
              </h3>
              <p className="text-xs text-[#CBD5E1] truncate">{currentTrack.artist}</p>
              <p className="text-[11px] text-[#E5C158] mt-1 truncate">{currentTrack.moodNote}</p>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavourite(currentTrack.id)}
              aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
              className="p-2 rounded-lg border border-white/10 hover:border-[#D4AF37]/50 transition-colors cursor-pointer shrink-0"
            >
              <Heart
                className={`w-4 h-4 ${isFav ? 'fill-[#F472B6] text-[#F472B6]' : 'text-[#94A3B8]'}`}
              />
            </button>
          </div>

          {/* Progress Bar & Duration */}
          <div>
            <input
              type="range"
              aria-label="Track progress"
              min={0}
              max={currentTrack.durationSec}
              value={Math.min(elapsedSec, currentTrack.durationSec)}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full accent-[#E5C158] cursor-pointer h-1.5"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-[#94A3B8] mt-1">
              <span>{formatTimeSec(elapsedSec)}</span>
              <span>{formatTimeSec(currentTrack.durationSec)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Toggle shuffle"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                shuffle
                  ? 'border-[#D4AF37] text-[#FDE68A] bg-[#1E3A8A]/50'
                  : 'border-white/10 text-[#94A3B8] hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="p-2.5 rounded-lg border border-white/15 text-[#F8F5EE] hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause track' : 'Play track'}
              className="w-12 h-12 rounded-full bg-[#1D4ED8] hover:bg-[#2563EB] border border-[#D4AF37]/60 text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next track"
              className="p-2.5 rounded-lg border border-white/15 text-[#F8F5EE] hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="Toggle repeat"
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                repeat
                  ? 'border-[#D4AF37] text-[#FDE68A] bg-[#1E3A8A]/50'
                  : 'border-white/10 text-[#94A3B8] hover:text-white'
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          {/* Volume + Real Provider Actions */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex items-center gap-3">
              <Volume2 className="w-4 h-4 text-[#E5C158] shrink-0" />
              <input
                type="range"
                aria-label="Music volume"
                min={0}
                max={1}
                step={0.02}
                value={volume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                className="flex-1 accent-[#3B82F6] cursor-pointer h-1.5"
              />
              <span className="text-[11px] font-mono-num text-[#CBD5E1] w-9 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={currentTrack.spotifySearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F2454] hover:bg-[#1E3A8A] border border-white/15 text-[11px] font-medium text-[#F8F5EE] transition-colors"
              >
                <ExternalLink className="w-3 h-3 text-[#34D399]" />
                <span>Open on Spotify</span>
              </a>
              <a
                href={currentTrack.youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F2454] hover:bg-[#1E3A8A] border border-white/15 text-[11px] font-medium text-[#F8F5EE] transition-colors"
              >
                <ExternalLink className="w-3 h-3 text-[#F87171]" />
                <span>Open on YouTube</span>
              </a>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0F2454] hover:bg-[#1E3A8A] border border-[#D4AF37]/40 text-[11px] font-medium text-[#FDE68A] transition-colors cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>Add Local Audio</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <p className="text-[11px] text-[#94A3B8] leading-snug">
              {providerNotice ??
                (currentTrack.isLocalUpload
                  ? 'Playing your local audio file inside the limousine.'
                  : isPlaying
                  ? 'Playing original limousine acoustic/piano arrangement. Use Spotify or YouTube links to stream the official studio recording.'
                  : 'Select Play for original in-car arrangement, upload your own audio file, or open the official track on Spotify/YouTube.')}
            </p>
          </div>
        </div>

        {/* Right: Categories, Language Selector, Tracklist & Queue */}
        <div className="md:col-span-7 flex flex-col min-h-0 bg-[#060C1E]">
          {/* Category / Language Tabs */}
          <div className="flex flex-wrap gap-1.5 p-3 border-b border-white/10 bg-[#08122E]">
            {PLAYLIST_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#1D4ED8] text-white border border-[#D4AF37]/60'
                    : 'bg-[#0F1C42] text-[#CBD5E1] hover:text-white border border-transparent'
                }`}
              >
                {cat.id === 'kannada'
                  ? 'Kannada'
                  : cat.id === 'hindi'
                  ? 'Hindi'
                  : cat.id === 'punjabi'
                  ? 'Punjabi'
                  : cat.id === 'english'
                  ? 'English'
                  : cat.id === 'acoustic'
                  ? "Vizzy's Acoustic"
                  : 'Aurora Ambient'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveCategory('favourites')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeCategory === 'favourites'
                  ? 'bg-[#1D4ED8] text-white border border-[#D4AF37]/60'
                  : 'bg-[#0F1C42] text-[#CBD5E1] hover:text-white'
              }`}
            >
              Favourites ({favourites.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveCategory('queue')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                activeCategory === 'queue'
                  ? 'bg-[#1D4ED8] text-white border border-[#D4AF37]/60'
                  : 'bg-[#0F1C42] text-[#CBD5E1] hover:text-white'
              }`}
            >
              <ListMusic className="w-3.5 h-3.5" />
              <span>Queue ({queueIds.length})</span>
            </button>
          </div>

          {activeCategoryMeta && (
            <div className="px-4 py-2.5 border-b border-white/10 bg-[#0A1434]">
              <p className="text-xs font-semibold text-[#E5C158]">{activeCategoryMeta.name}</p>
              <p className="text-[11px] text-[#93C5FD]">{activeCategoryMeta.description}</p>
            </div>
          )}

          {/* Track List */}
          <div className="flex-1 overflow-y-auto custom-scroll p-3 space-y-1.5 max-h-[260px] md:max-h-[340px]">
            {visibleTracks.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-8 text-center">
                {activeCategory === 'favourites'
                  ? 'Tap the heart next to any song to save it to your favourites.'
                  : 'Your Up Next queue is empty. Click "+ Queue" on any song to line it up.'}
              </p>
            ) : (
              visibleTracks.map((track, idx) => {
                const active = track.id === currentTrack.id;
                const trackFav = favourites.includes(track.id);
                return (
                  <div
                    key={`${track.id}-${idx}`}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#172C66] border-[#D4AF37]/60'
                        : 'bg-[#0B1533] border-white/5 hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTrack(track.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#F8F5EE] truncate">
                        {track.title}
                      </p>
                      <p className="text-[11px] text-[#94A3B8] truncate">
                        {track.artist} · {formatTimeSec(track.durationSec)}
                      </p>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavourite(track.id)}
                        aria-label={`Favourite ${track.title}`}
                        className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            trackFav ? 'fill-[#F472B6] text-[#F472B6]' : 'text-[#64748B]'
                          }`}
                        />
                      </button>
                      {activeCategory === 'queue' ? (
                        <button
                          type="button"
                          onClick={() => onRemoveFromQueue(idx)}
                          className="px-2 py-1 rounded text-[11px] text-[#FCA5A5] hover:bg-white/10 cursor-pointer"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToQueue(track.id)}
                          className="px-2 py-1 rounded text-[11px] text-[#93C5FD] hover:bg-white/10 cursor-pointer whitespace-nowrap"
                        >
                          + Queue
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
