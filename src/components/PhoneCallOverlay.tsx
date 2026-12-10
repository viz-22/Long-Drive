import React from 'react';
import { Phone, PhoneOff } from 'lucide-react';

export interface PhoneCallOverlayProps {
  answered: boolean;
  onAnswer: () => void;
}

export const PhoneCallOverlay: React.FC<PhoneCallOverlayProps> = ({ answered, onAnswer }) => {
  return (
    <div
      data-testid="phone-call-overlay"
      className="fixed top-20 right-4 sm:right-8 z-30 pointer-events-auto w-72 sm:w-80 rounded-2xl border border-[#D4AF37]/50 bg-[#09122B]/95 p-5 shadow-2xl"
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#E5C158] mb-3">
        <span>{answered ? 'Connected' : 'Calling'}</span>
        <span>00:0{answered ? '4' : '0'}</span>
      </div>

      <div className="flex items-center gap-3.5 mb-4">
        <div className="w-12 h-12 rounded-full bg-[#1E3A8A] border border-[#D4AF37]/60 flex items-center justify-center font-display text-xl font-bold text-[#FDE68A]">
          R
        </div>
        <div>
          <p className="font-display text-xl font-semibold text-[#F8F5EE]">
            Incoming call: Raya ❤️
          </p>
          <p className="text-xs text-[#93C5FD]">DS &amp; Jacks · Gate Driveway</p>
        </div>
      </div>

      {!answered ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onAnswer}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Phone className="w-4 h-4" />
            <span>Answer Call</span>
          </button>
          <div className="w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-[#94A3B8]">
            <PhoneOff className="w-4 h-4" />
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#0F1F4A] border border-white/10 p-3 text-sm text-[#F8F5EE] leading-relaxed">
          <p className="text-[11px] uppercase tracking-wider text-[#E5C158] mb-1">Vizzy</p>
          <p>&ldquo;Hey, beautiful. Come downstairs. I&apos;ve got a little surprise for you.&rdquo;</p>
        </div>
      )}
    </div>
  );
};
