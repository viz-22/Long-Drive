import React from 'react';
import { formatHeartsCounter } from '../game/journeyRules';

export interface FinalLetterModalProps {
  heartsCollected: number;
  completionPercent: number;
  onRestart: () => void;
}

export const FinalLetterModal: React.FC<FinalLetterModalProps> = ({
  heartsCollected,
  completionPercent,
  onRestart,
}) => {
  return (
    <div
      data-testid="final-letter-overlay"
      className="fixed inset-0 z-40 pointer-events-auto flex items-center justify-end p-4 sm:p-8 bg-gradient-to-l from-[#040816]/90 via-[#040816]/45 to-transparent"
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto custom-scroll rounded-2xl border border-[#D4AF37]/55 bg-[#081028]/95 p-6 sm:p-8 shadow-2xl text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#E5C158] mb-2">
          A Letter For Raya
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FFFDF7] mb-5">
          For my favourite girl, Raya.
        </h2>

        <div className="rounded-xl bg-[#FDF8EC] text-[#1C2438] p-5 sm:p-6 border border-[#D4AF37]/70 shadow-inner space-y-3 font-display text-lg leading-relaxed">
          <p>Dear Raya,</p>
          <p>Maybe this wasn&apos;t a real road trip.</p>
          <p>
            Maybe there wasn&apos;t an actual limousine, a sunflower road, a beautiful viewpoint, or an evening beneath a sky full of stars.
          </p>
          <p>But every little detail here came from one simple thought.</p>
          <p>I wanted to spend time with you.</p>
          <p>
            I wanted to make you smile, surprise you, share your favourite chai and donuts, collect little moments, and take you somewhere beautiful.
          </p>
          <p>
            If distance makes it difficult for us to go on dates, I&apos;ll keep finding little ways to bring beautiful dates to you.
          </p>
          <p>
            And if I had to choose my favourite destination in this entire world, it would never be a place.
          </p>
          <p className="font-semibold text-[#1E3A8A]">It would be you.</p>
          <p>Thank you for being part of my little world.</p>
          <p className="pt-2 font-semibold">
            With love,
            <br />
            Vizzy ❤️
          </p>
        </div>

        {/* Journey Stats */}
        <div className="grid grid-cols-3 gap-3 my-5">
          <div className="rounded-xl bg-[#0D1A40] border border-white/10 p-3 text-center">
            <p className="text-[11px] uppercase tracking-wider text-[#93C5FD]">Hearts</p>
            <p className="font-mono-num text-xl font-semibold text-[#FDE68A] mt-0.5">
              {formatHeartsCounter(heartsCollected)}
            </p>
          </div>
          <div className="rounded-xl bg-[#0D1A40] border border-white/10 p-3 text-center">
            <p className="text-[11px] uppercase tracking-wider text-[#93C5FD]">Journey</p>
            <p className="font-mono-num text-xl font-semibold text-[#FDE68A] mt-0.5">
              {completionPercent}%
            </p>
          </div>
          <div className="rounded-xl bg-[#0D1A40] border border-white/10 p-3 text-center">
            <p className="text-[11px] uppercase tracking-wider text-[#93C5FD]">Date</p>
            <p className="text-sm font-semibold text-[#34D399] mt-1">Completed</p>
          </div>
        </div>

        <p className="font-display italic text-lg text-[#E5C158] text-center mb-5">
          The End? No. Just another beautiful memory.
        </p>

        <button
          type="button"
          data-start="true"
          onClick={onRestart}
          className="w-full py-3.5 px-6 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] border border-[#D4AF37]/70 text-white font-semibold tracking-wide transition-colors cursor-pointer"
        >
          DRIVE AGAIN WITH ME ❤️
        </button>
      </div>
    </div>
  );
};
