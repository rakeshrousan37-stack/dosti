import React, { useState } from 'react';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import type { Language, PublicCoupon } from '../types';
import { getCopy } from '../i18n';
import { DigitalCouponCard } from './DigitalCouponCard';

interface CouponLookupProps {
  lang: Language;
  recentCoupons: PublicCoupon[];
}

export const CouponLookup: React.FC<CouponLookupProps> = ({ lang, recentCoupons }) => {
  const t = getCopy(lang);
  const [codeInput, setCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [foundCoupon, setFoundCoupon] = useState<PublicCoupon | null>(null);

  const performLookup = async (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setErrorMsg(null);
    setFoundCoupon(null);
    try {
      const response = await fetch(`/api/coupons/lookup?code=${encodeURIComponent(cleaned)}`);
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || t.lookup.notFound);
        return;
      }
      setFoundCoupon(data.coupon);
    } catch {
      setErrorMsg(t.lookup.notFound);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(codeInput);
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-10">
      <div className="max-w-2xl mx-auto text-center space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B3B2B]">
          {t.lookup.title}
        </h1>
        <p className="text-base text-[#5A6058]">{t.lookup.subtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-xl mx-auto flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5A6058] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder={t.lookup.placeholder}
            aria-label={t.lookup.placeholder}
            className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/20 text-sm font-mono tracking-wider text-[#1D241E] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#5A6058]/70 focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-12 px-6 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-65 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t.lookup.searching}</span>
            </>
          ) : (
            <span>{t.lookup.button}</span>
          )}
        </button>
      </form>

      <p className="text-center text-xs text-[#5A6058]">{t.lookup.privacyCaption}</p>

      {errorMsg && (
        <div
          role="alert"
          className="max-w-xl mx-auto flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-sm text-[#7A1E1E]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {foundCoupon && <DigitalCouponCard coupon={foundCoupon} lang={lang} />}

      {!foundCoupon && recentCoupons.length > 0 && (
        <div className="max-w-xl mx-auto pt-4 border-t border-[#1B3B2B]/12 space-y-3">
          <p className="text-xs font-semibold text-[#5A6058]">
            {lang === 'bn' ? 'সাম্প্রতিক কুপন' : 'Recent coupons from this session'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentCoupons.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  setCodeInput(c.code);
                  void performLookup(c.code);
                }}
                className="px-4 py-3 rounded-xl bg-[#EFE9DC]/75 hover:bg-[#EFE9DC] text-left transition-colors cursor-pointer"
              >
                <p className="font-mono text-sm font-semibold text-[#1B3B2B] tabular-nums">
                  {c.code}
                </p>
                <p className="text-xs text-[#5A6058]">
                  {c.friendName} · {c.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
