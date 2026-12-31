import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView, Language } from '../types';
import { getCopy } from '../i18n';

interface NavbarProps {
  lang: Language;
  view: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, view, onNavigate }) => {
  const t = getCopy(lang);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLink = (targetView: AppView, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(targetView, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F3EA]/92 backdrop-blur-md border-b border-[#1B3B2B]/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand logo */}
        <button
          type="button"
          onClick={() => handleLink('home', 'top')}
          aria-label={t.brand}
          className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B2B] rounded-lg"
        >
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-12-31_at_10.43.08_PM_572bc748.jpeg"
            alt="DOSTI"
            className="h-11 sm:h-12 w-auto object-contain mix-blend-multiply"
          />
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A6058]">
          <button
            type="button"
            onClick={() => handleLink('home', 'top')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#1B3B2B] ${
              view === 'home' ? 'text-[#1B3B2B] underline underline-offset-8 decoration-[#C9A24B]' : ''
            }`}
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#1B3B2B]"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => handleLink('lookup')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#1B3B2B] ${
              view === 'lookup' ? 'text-[#1B3B2B] underline underline-offset-8 decoration-[#C9A24B]' : ''
            }`}
          >
            {t.nav.myCoupon}
          </button>
          <button
            type="button"
            onClick={() => handleLink('admin')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#1B3B2B] ${
              view === 'admin' ? 'text-[#1B3B2B] underline underline-offset-8 decoration-[#C9A24B]' : ''
            }`}
          >
            {t.nav.admin}
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('home', 'register')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-xl bg-[#1B3B2B] text-[#FBF9F4] hover:bg-[#26503B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.giftCup}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#1B3B2B] hover:bg-[#1B3B2B]/8 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#FBF9F4] border-b border-[#1B3B2B]/12 px-5 py-4 space-y-2 animate-settle">
          <button
            type="button"
            onClick={() => handleLink('home', 'top')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D241E] border-b border-[#1B3B2B]/8"
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D241E] border-b border-[#1B3B2B]/8"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => handleLink('lookup')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D241E] border-b border-[#1B3B2B]/8"
          >
            {t.nav.myCoupon}
          </button>
          <button
            type="button"
            onClick={() => handleLink('admin')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D241E] border-b border-[#1B3B2B]/8"
          >
            {t.nav.admin}
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'register')}
            className="mt-2 w-full py-3 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-medium"
          >
            {t.nav.giftCup}
          </button>
        </div>
      )}
    </header>
  );
};
