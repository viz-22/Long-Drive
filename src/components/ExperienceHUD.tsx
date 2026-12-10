import React from 'react';
import {
  Music,
  Volume2,
  VolumeX,
  Wind,
  Pause,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Magnet,
} from 'lucide-react';
import { formatHeartsCounter, SCENE_METADATA } from '../game/journeyRules';
import { getHeartMilestoneMessage } from '../game/heartGameLogic';
import { DialoguePrompt, GraphicsQuality, SceneId } from '../game/types';

export interface ExperienceHUDProps {
  sceneId: SceneId;
  heartsCollected: number;
  sessionHearts: number;
  goldenUnlocked: boolean;
  quality: GraphicsQuality;
  musicEnabled: boolean;
  ambientEnabled: boolean;
  dialogue: DialoguePrompt | null;
  heartGameProgress: number;
  heartGameMagnet: boolean;
  heartGameSpeed: number;
  nearRayaAtViewpoint: boolean;
  holdingHands: boolean;
  movieElapsedSec: number;
  movieDurationSec: number;
  onAction: (actionId: string) => void;
  onToggleMusicDrawer: () => void;
  onToggleMusicMute: () => void;
  onToggleAmbient: () => void;
  onToggleQuality: () => void;
  onPause: () => void;
  onMobileLane: (dir: -1 | 1) => void;
  onMobileAccel: (state: 'up' | 'down' | 'none') => void;
  onMobileMagnet: () => void;
  onMobileWalk: (x: number, y: number) => void;
}

export const ExperienceHUD: React.FC<ExperienceHUDProps> = ({
  sceneId,
  heartsCollected,
  sessionHearts,
  goldenUnlocked,
  quality,
  musicEnabled,
  ambientEnabled,
  dialogue,
  heartGameProgress,
  heartGameMagnet,
  heartGameSpeed,
  nearRayaAtViewpoint,
  holdingHands,
  movieElapsedSec,
  movieDurationSec,
  onAction,
  onToggleMusicDrawer,
  onToggleMusicMute,
  onToggleAmbient,
  onToggleQuality,
  onPause,
  onMobileLane,
  onMobileAccel,
  onMobileMagnet,
  onMobileWalk,
}) => {
  const meta = SCENE_METADATA[sceneId];
  const milestoneMsg = getHeartMilestoneMessage(sessionHearts, goldenUnlocked);

  return (
    <div
      data-testid="experience-hud"
      className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6"
    >
      {/* Floating Sunflower Petals for Sunflower & Lavender Road */}
      {sceneId === 'sunflower-road' && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-3.5 h-2 rounded-full bg-[#FACC15]/80 shadow-sm animate-bounce"
              style={{
                left: `${(i * 9 + 4) % 94}%`,
                top: `${(i * 13 + 8) % 72}%`,
                animationDuration: `${2.2 + (i % 4) * 0.6}s`,
                transform: `rotate(${i * 35}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* TOP BAR CLUSTER */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Chapter & Hearts Counter */}
        <div className="pointer-events-auto rounded-xl border border-[#D4AF37]/35 bg-[#080F26]/90 px-3 py-2 sm:px-4 sm:py-2.5 shadow-lg">
          <div className="flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#E5C158]">
            <span>Chapter {String(meta.chapterNumber).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[140px] sm:max-w-none">{meta.locationLabel}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 mt-0.5 sm:mt-1">
            <span className="font-display text-base sm:text-lg font-semibold text-[#F8F5EE]">
              {meta.title}
            </span>
            <span
              data-testid="hearts-counter"
              className="font-mono-num text-xs sm:text-sm font-semibold text-[#FDE68A]"
            >
              ❤️ Hearts Collected: {formatHeartsCounter(heartsCollected)}
            </span>
          </div>
        </div>

        {/* Top-Right: Compact Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMusicDrawer();
            }}
            aria-label="Open Limousine Music System"
            className="inline-flex items-center gap-2 h-10 px-3 rounded-xl border border-[#D4AF37]/45 bg-[#080F26]/90 hover:bg-[#13224F] text-xs font-medium text-[#FDE68A] transition-colors cursor-pointer"
          >
            <Music className="w-4 h-4" />
            <span className="hidden sm:inline">Playlist</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMusicMute();
            }}
            aria-label={musicEnabled ? 'Mute music' : 'Unmute music'}
            className="w-10 h-10 rounded-xl border border-white/15 bg-[#080F26]/90 hover:border-[#D4AF37]/50 text-[#F8F5EE] flex items-center justify-center transition-colors cursor-pointer"
          >
            {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#94A3B8]" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleAmbient();
            }}
            aria-label={ambientEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
            className={`w-10 h-10 rounded-xl border bg-[#080F26]/90 flex items-center justify-center transition-colors cursor-pointer ${
              ambientEnabled ? 'border-white/15 text-[#93C5FD]' : 'border-white/10 text-[#64748B]'
            }`}
          >
            <Wind className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleQuality();
            }}
            aria-label={`Graphics quality: ${quality}`}
            className="hidden sm:inline-flex items-center h-10 px-3 rounded-xl border border-white/15 bg-[#080F26]/90 hover:border-[#D4AF37]/50 text-xs font-medium text-[#CBD5E1] transition-colors cursor-pointer"
          >
            Quality: {quality === 'high' ? 'High' : 'Low'}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause evening"
            className="w-10 h-10 rounded-xl border border-white/15 bg-[#080F26]/90 hover:border-[#D4AF37]/50 text-[#F8F5EE] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* HEART GAME PROGRESS & CONTROLS */}
      {sceneId === 'heart-game' && (
        <div className="pointer-events-none flex flex-col items-center gap-3 mt-2 mb-auto">
          <div className="pointer-events-auto w-full max-w-md rounded-xl border border-[#D4AF37]/45 bg-[#080F26]/90 px-4 py-2.5 shadow-xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-[#FDE68A]">Little Moments Collected</span>
              <span className="font-mono-num text-[#93C5FD]">
                {heartGameSpeed} km/h · {Math.round(heartGameProgress * 100)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#111C44] overflow-hidden">
              <div
                className="h-full bg-[#F43F5E] transition-all duration-150"
                style={{ width: `${Math.round(heartGameProgress * 100)}%` }}
              />
            </div>
            <p className="text-xs text-[#F8F5EE] mt-2 text-center italic">{milestoneMsg}</p>
            <p className="text-[11px] text-[#94A3B8] mt-1 text-center">
              A/D or Left/Right Steer · W/S Speed · Space Heart Magnet{' '}
              {heartGameMagnet ? '(Magnet Active!)' : ''}
            </p>
          </div>

          {/* Mobile & Touch Controls (hidden on desktop) */}
          <div className="pointer-events-auto flex md:hidden items-center gap-2 mt-28">
            <button
              type="button"
              onClick={() => onMobileLane(-1)}
              aria-label="Move limousine left"
              className="w-12 h-12 rounded-xl bg-[#0B173B]/95 border border-[#D4AF37]/40 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onMouseDown={() => onMobileAccel('up')}
              onMouseUp={() => onMobileAccel('none')}
              onTouchStart={() => onMobileAccel('up')}
              onTouchEnd={() => onMobileAccel('none')}
              aria-label="Accelerate limousine"
              className="w-12 h-12 rounded-xl bg-[#0B173B]/95 border border-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              onMouseDown={() => onMobileAccel('down')}
              onMouseUp={() => onMobileAccel('none')}
              onTouchStart={() => onMobileAccel('down')}
              onTouchEnd={() => onMobileAccel('none')}
              aria-label="Brake limousine"
              className="w-12 h-12 rounded-xl bg-[#0B173B]/95 border border-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onMobileMagnet}
              aria-label="Activate heart magnet"
              className={`px-3 h-12 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                heartGameMagnet
                  ? 'bg-[#1D4ED8] border-[#D4AF37] text-white'
                  : 'bg-[#0B173B]/95 border-[#D4AF37]/40 text-[#FDE68A]'
              }`}
            >
              <Magnet className="w-4 h-4" />
              <span>Magnet</span>
            </button>
            <button
              type="button"
              onClick={() => onMobileLane(1)}
              aria-label="Move limousine right"
              className="w-12 h-12 rounded-xl bg-[#0B173B]/95 border border-[#D4AF37]/40 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* VIEWPOINT SINGLE-CONTROLLER + COMPANION CONTROLS */}
      {sceneId === 'viewpoint' && (
        <div className="pointer-events-none flex items-end justify-between gap-4 mt-auto mb-2">
          <div className="pointer-events-auto flex items-center gap-1.5 sm:hidden">
            <button
              type="button"
              onTouchStart={() => onMobileWalk(-1, 0)}
              onTouchEnd={() => onMobileWalk(0, 0)}
              onMouseDown={() => onMobileWalk(-1, 0)}
              onMouseUp={() => onMobileWalk(0, 0)}
              aria-label="Walk left"
              className="w-11 h-11 rounded-lg bg-[#080F26]/90 border border-white/20 text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onTouchStart={() => onMobileWalk(0, -1)}
              onTouchEnd={() => onMobileWalk(0, 0)}
              onMouseDown={() => onMobileWalk(0, -1)}
              onMouseUp={() => onMobileWalk(0, 0)}
              aria-label="Walk forward"
              className="w-11 h-11 rounded-lg bg-[#080F26]/90 border border-white/20 text-white flex items-center justify-center"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              onTouchStart={() => onMobileWalk(1, 0)}
              onTouchEnd={() => onMobileWalk(0, 0)}
              onMouseDown={() => onMobileWalk(1, 0)}
              onMouseUp={() => onMobileWalk(0, 0)}
              aria-label="Walk right"
              className="w-11 h-11 rounded-lg bg-[#080F26]/90 border border-white/20 text-white flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {nearRayaAtViewpoint && !holdingHands && (
            <button
              type="button"
              onClick={() => onAction('hold-hands')}
              className="pointer-events-auto mx-auto px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] border border-[#D4AF37]/70 text-sm font-semibold text-white shadow-xl cursor-pointer"
            >
              HOLD HER HAND ❤️ [E]
            </button>
          )}
        </div>
      )}

      {/* AMPHITHEATRE 60-SECOND FILM PROGRESS */}
      {sceneId === 'amphitheatre' && (
        <div className="pointer-events-none flex justify-center mt-2 mb-auto">
          <div className="pointer-events-auto rounded-xl border border-[#D4AF37]/35 bg-[#080F26]/90 px-4 py-1.5 flex items-center gap-3 text-xs shadow-lg">
            <Sparkles className="w-4 h-4 text-[#E5C158]" />
            <span className="text-[#F8F5EE] font-medium">Our Animated Short Film</span>
            <span className="font-mono-num text-[#93C5FD]">
              {Math.floor(movieElapsedSec)}s / {movieDurationSec}s
            </span>
          </div>
        </div>
      )}

      {/* BOTTOM-CENTER DIALOGUE / INTERACTION PROMPT */}
      {dialogue && (
        <div className="pointer-events-none flex justify-center">
          <div
            data-testid="dialogue-card"
            className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-[#D4AF37]/45 bg-[#080F26]/95 px-6 py-4 shadow-2xl"
          >
            {dialogue.speaker && (
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C158] mb-1">
                {dialogue.speaker}
              </p>
            )}
            <p className="font-display text-xl sm:text-2xl text-[#FFFDF7] leading-snug">
              {dialogue.text}
            </p>
            {dialogue.subtext && (
              <p className="text-xs sm:text-sm text-[#93C5FD] mt-1">{dialogue.subtext}</p>
            )}

            {dialogue.actions && dialogue.actions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 mt-4">
                {dialogue.actions.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => onAction(act.id)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      act.variant === 'secondary'
                        ? 'border border-white/20 bg-[#0F1D45] hover:bg-[#1A2D66] text-[#F8F5EE]'
                        : 'bg-[#1D4ED8] hover:bg-[#2563EB] border border-[#D4AF37]/70 text-white'
                    }`}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
