import React from 'react';
import { SCENE_METADATA, SCENE_ORDER } from '../game/journeyRules';
import { GraphicsQuality, SceneId } from '../game/types';

export interface PauseModalProps {
  open: boolean;
  currentScene: SceneId;
  highestSceneIndex: number;
  quality: GraphicsQuality;
  ambientVolume: number;
  onResume: () => void;
  onSelectScene: (scene: SceneId) => void;
  onToggleQuality: () => void;
  onChangeAmbientVolume: (vol: number) => void;
  onRestart: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  currentScene,
  highestSceneIndex,
  quality,
  ambientVolume,
  onResume,
  onSelectScene,
  onToggleQuality,
  onChangeAmbientVolume,
  onRestart,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center bg-black/65 p-4">
      <div
        role="dialog"
        aria-label="Pause Menu"
        className="w-full max-w-xl rounded-2xl border border-[#D4AF37]/50 bg-[#080F26] p-6 shadow-2xl text-[#F8F5EE] max-h-[88vh] overflow-y-auto custom-scroll"
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
              Evening Paused
            </p>
            <h2 className="font-display text-3xl font-semibold">The Longest Drive To You</h2>
          </div>
          <button
            type="button"
            onClick={onResume}
            className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-sm font-semibold text-white cursor-pointer"
          >
            Resume
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div className="rounded-xl bg-[#0D193D] border border-white/10 p-3.5 flex items-center justify-between">
            <span className="text-xs font-medium text-[#CBD5E1]">Graphics Quality</span>
            <button
              type="button"
              onClick={onToggleQuality}
              className="px-3 py-1 rounded-lg bg-[#1E3A8A] text-xs font-semibold text-[#FDE68A] cursor-pointer"
            >
              {quality === 'high' ? 'High (Shadows On)' : 'Low (Performance)'}
            </button>
          </div>
          <div className="rounded-xl bg-[#0D193D] border border-white/10 p-3.5 flex items-center gap-3">
            <span className="text-xs font-medium text-[#CBD5E1] whitespace-nowrap">Ambience</span>
            <input
              type="range"
              aria-label="Ambient sound volume"
              min={0}
              max={1}
              step={0.05}
              value={ambientVolume}
              onChange={(e) => onChangeAmbientVolume(Number(e.target.value))}
              className="flex-1 accent-[#E5C158] cursor-pointer"
            />
          </div>
        </div>

        <p className="text-xs uppercase tracking-[0.16em] text-[#93C5FD] mb-2">
          Journey Chapters
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
          {SCENE_ORDER.map((id, idx) => {
            const meta = SCENE_METADATA[id];
            const active = id === currentScene;
            const locked = idx > highestSceneIndex;
            return (
              <button
                key={id}
                type="button"
                disabled={locked}
                onClick={() => onSelectScene(id)}
                className={`p-2.5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] border-[#D4AF37] text-white cursor-pointer'
                    : locked
                    ? 'bg-[#0A1128] border-white/5 text-[#475569] cursor-not-allowed'
                    : 'bg-[#0D193D] border-white/10 hover:border-[#D4AF37]/50 text-[#E2E8F0] cursor-pointer'
                }`}
              >
                <p className="text-[10px] uppercase tracking-wider opacity-80">
                  Ch {meta.chapterNumber}
                </p>
                <p className="text-xs font-semibold truncate">{meta.title}</p>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onRestart}
            className="px-4 py-2 rounded-xl border border-white/20 hover:border-[#FCA5A5] text-xs font-semibold text-[#FCA5A5] cursor-pointer"
          >
            Restart From DS &amp; Jacks
          </button>
          <button
            type="button"
            onClick={onResume}
            className="px-5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-xs font-semibold text-white cursor-pointer"
          >
            Continue Driving
          </button>
        </div>
      </div>
    </div>
  );
};
