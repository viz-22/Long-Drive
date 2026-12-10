import React from 'react';
import { X, Coffee } from 'lucide-react';

export interface SnackBasketModalProps {
  open: boolean;
  chaiTasted: boolean;
  onSipChai: () => void;
  onClose: () => void;
}

export const SnackBasketModal: React.FC<SnackBasketModalProps> = ({
  open,
  chaiTasted,
  onSipChai,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 pointer-events-auto flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-label="Limousine Snack Surprise Basket"
        className="w-full max-w-lg rounded-2xl border border-[#D4AF37]/50 bg-[#09122B] p-6 shadow-2xl text-[#F8F5EE]"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C158]">
              The Snack Surprise
            </p>
            <h3 className="font-display text-2xl font-semibold">
              Everything You Love, Packed For Tonight
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close snack basket"
            className="p-2 rounded-lg border border-white/15 text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Custom Inline SVG Tea Cup + Donuts Illustration */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="rounded-xl bg-[#0F1D45] border border-white/10 p-4 flex flex-col items-center text-center">
            <svg viewBox="0 0 80 72" className="w-16 h-14 mb-2">
              <path d="M26 14c0-5 5-5 5-10M39 14c0-5 5-5 5-10M52 14c0-5 5-5 5-10" stroke="#FDE68A" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.85" />
              <path d="M18 24h42l-5 28a10 10 0 0 1-10 8H33a10 10 0 0 1-10-8L18 24z" fill="#FEF3C7" stroke="#D4AF37" strokeWidth="2" />
              <path d="M60 29h6a6 6 0 0 1 0 12h-7" fill="none" stroke="#FEF3C7" strokeWidth="3.5" />
              <ellipse cx="39" cy="24" rx="20" ry="4" fill="#B45309" />
            </svg>
            <p className="text-sm font-semibold text-[#FDE68A]">1. Elachi Chai</p>
            <p className="text-xs text-[#CBD5E1] mt-0.5">Warm cardamom tea, brewed just right</p>
            <button
              type="button"
              onClick={onSipChai}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] text-xs font-medium text-white cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>{chaiTasted ? 'Warm & Perfect (+3 ❤️)' : 'Take a Sip'}</span>
            </button>
          </div>

          <div className="rounded-xl bg-[#0F1D45] border border-white/10 p-4 flex flex-col items-center text-center">
            <svg viewBox="0 0 80 72" className="w-16 h-14 mb-2">
              <circle cx="30" cy="40" r="16" fill="#D97706" />
              <circle cx="30" cy="39" r="14" fill="#F472B6" />
              <circle cx="30" cy="40" r="5" fill="#0F1D45" />
              <circle cx="52" cy="32" r="15" fill="#B45309" />
              <circle cx="52" cy="31" r="13" fill="#78350F" />
              <circle cx="52" cy="32" r="4.5" fill="#0F1D45" />
              <circle cx="26" cy="32" r="1.5" fill="#FEF08A" />
              <circle cx="36" cy="43" r="1.5" fill="#A78BFA" />
              <circle cx="56" cy="25" r="1.5" fill="#FDE68A" />
            </svg>
            <p className="text-sm font-semibold text-[#FDE68A]">2. Donuts (Never Bagels!)</p>
            <p className="text-xs text-[#CBD5E1] mt-0.5">Strawberry glaze &amp; Belgian chocolate</p>
          </div>
        </div>

        <div className="rounded-xl bg-[#0F1D45] border border-white/10 p-3.5 text-xs text-[#CBD5E1] space-y-1 mb-4">
          <p><span className="text-[#FDE68A] font-semibold">3. Artisanal Chocolates</span> · Dark &amp; hazelnut truffles</p>
          <p><span className="text-[#FDE68A] font-semibold">4. Favourite Snacks</span> · Crunchies for the city drive</p>
        </div>

        {/* Handwritten Note */}
        <div className="rounded-xl bg-[#FFFBEB] text-[#1E293B] p-4 border-2 border-[#D4AF37]/60 shadow-inner">
          <p className="text-[11px] uppercase tracking-wider text-[#92400E] mb-1">
            5. Handwritten Note
          </p>
          <p className="font-display text-lg italic leading-snug">
            &ldquo;I remembered the important things. Your favourite chai, your favourite donuts, and a whole evening with me. — Vizzy ❤️&rdquo;
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-sm font-semibold text-white cursor-pointer"
          >
            Continue Our Drive
          </button>
        </div>
      </div>
    </div>
  );
};
