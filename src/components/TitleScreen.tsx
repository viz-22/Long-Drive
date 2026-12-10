import React from 'react';

export interface TitleScreenProps {
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  return (
    <div
      data-testid="title-screen"
      className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-6 sm:p-10 bg-gradient-to-r from-[#050918]/85 via-[#050918]/40 to-transparent"
    >
      {/* Top Dedication */}
      <div className="pointer-events-auto max-w-xl">
        <p className="text-xs uppercase tracking-[0.22em] text-[#E5C158]">
          Dedicated to Raya, from Vizzy
        </p>
      </div>

      {/* Main Title Lockup in Left Negative Space (keeping 3D DS & Jacks + Limo clear) */}
      <div className="pointer-events-auto max-w-xl space-y-5">
        <svg viewBox="0 0 420 58" className="w-72 sm:w-88 h-auto" aria-hidden="true">
          <line x1="0" y1="29" x2="145" y2="29" stroke="#D4AF37" strokeWidth="1" opacity="0.6" />
          <path
            d="M210 15c-4-6-13-4-13 3.5 0 7 13 15.5 13 15.5s13-8.5 13-15.5c0-7.5-9-9.5-13-3.5z"
            fill="#E5C158"
            opacity="0.9"
          />
          <line x1="275" y1="29" x2="420" y2="29" stroke="#D4AF37" strokeWidth="1" opacity="0.6" />
          <text
            x="210"
            y="52"
            textAnchor="middle"
            fill="#93C5FD"
            fontSize="11"
            letterSpacing="4"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            DS &amp; JACKS · BENGALURU · VIEWPOINT
          </text>
        </svg>

        <h1 className="font-display text-4xl sm:text-6xl font-semibold text-[#FFFDF7] leading-[1.06] text-balance">
          The Longest Drive To You
        </h1>

        <p className="text-base sm:text-lg text-[#CBD5E1] max-w-md leading-relaxed">
          &ldquo;Distance may keep us apart, but tonight, every road leads to you.&rdquo;
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="px-7 py-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] border border-[#D4AF37]/75 text-white font-semibold tracking-wide shadow-xl transition-colors cursor-pointer"
          >
            Start Our Evening ❤️
          </button>
        </div>
      </div>

      {/* Flat Borderless Control Hint */}
      <div className="text-xs text-[#94A3B8] tracking-wide">
        Enter or Space to Start · WASD / Arrows to Drive &amp; Walk · Mouse Drag to Look · Esc Pause
      </div>
    </div>
  );
};
