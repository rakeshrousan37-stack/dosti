import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  History,
  Leaf,
  Loader2,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import type { AppView, GiftType, Language, PublicCoupon } from '../types';
import { getCopy } from '../i18n';
import { formatShortDate, statusColorClasses } from '../utils/format';
import { DigitalCouponCard } from './DigitalCouponCard';
import { PastHistoryModal } from './PastHistoryModal';
import { TestimonialsSection } from './TestimonialsSection';

const HERO_IMG = '/src/assets/images/hero_tea_ritual_1798733301726.jpg';
const TEA_IMG = '/src/assets/images/gift_masala_tea_1798733300736.jpg';
const COFFEE_IMG = '/src/assets/images/gift_artisan_coffee_1798733302253.jpg';
const STORY_IMG = '/src/assets/images/story_tea_garden_1798733302369.jpg';

interface CustomerHomeProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  onNavigate: (view: AppView, sectionId?: string) => void;
  recentCoupons: PublicCoupon[];
  onCouponCreated: (coupon: PublicCoupon) => void;
}

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  lang,
  onLangChange,
  onNavigate,
  recentCoupons,
  onCouponCreated,
}) => {
  const t = getCopy(lang);
  const howRef = useRef<HTMLDivElement | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const registerRef = useRef<HTMLDivElement | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [friendName, setFriendName] = useState('');
  const [friendPhone, setFriendPhone] = useState('');
  const [giftType, setGiftType] = useState<GiftType>('tea');
  const [purchaseConfirmed, setPurchaseConfirmed] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedCoupon, setGeneratedCoupon] = useState<PublicCoupon | null>(null);

  useEffect(() => {
    const targets = [howRef.current, storyRef.current, registerRef.current].filter(
      (el): el is HTMLDivElement => el !== null
    );
    if (targets.length === 0) return;
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [generatedCoupon]);

  const [historyPhone, setHistoryPhone] = useState('');
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyResults, setHistoryResults] = useState<PublicCoupon[] | null>(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const dismissedPhonesRef = useRef<Set<string>>(new Set());

  const toAsciiDigits = (val: string) =>
    val.replace(/[০-৯]/g, (ch) => String(ch.charCodeAt(0) - 0x09e6)).replace(/\D/g, '');

  const normalizeKey = (raw: string) => {
    const digits = toAsciiDigits(raw);
    return digits.length === 13 && digits.startsWith('8801') ? digits.slice(2) : digits;
  };

  const fetchPastCoupons = async (rawPhone: string, openEvenIfEmpty = true) => {
    const cleaned = rawPhone.trim();
    const digits = normalizeKey(cleaned);
    setHistoryError(null);
    if (digits.length < 10 || digits.length > 15) {
      if (openEvenIfEmpty) {
        setHistoryResults(null);
        setHistoryError(
          lang === 'bn'
            ? 'অনুগ্রহ করে একটি সঠিক মোবাইল নম্বর লিখুন।'
            : 'Please enter a valid mobile number.'
        );
      }
      return;
    }

    setHistoryPhone(cleaned);
    setHistoryLoading(true);
    if (openEvenIfEmpty) {
      setHistoryModalOpen(true);
    }
    try {
      const response = await fetch('/api/coupons/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned }),
      });
      const text = await response.text();
      let data: { error?: string; coupons?: PublicCoupon[] } = {};
      try {
        data = text ? (JSON.parse(text) as { error?: string; coupons?: PublicCoupon[] }) : {};
      } catch {
        data = {};
      }
      if (!response.ok) {
        setHistoryResults(null);
        if (openEvenIfEmpty) {
          setHistoryError(data.error || 'Could not load past coupons. Please try again.');
        }
        return;
      }
      const list = data.coupons || [];
      setHistoryResults(list);
      if (openEvenIfEmpty || (list.length > 0 && !dismissedPhonesRef.current.has(digits))) {
        setHistoryModalOpen(true);
      }
    } catch {
      setHistoryResults(null);
      if (openEvenIfEmpty) {
        setHistoryError(
          lang === 'bn'
            ? 'সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Network error. Please try again in a moment.'
        );
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  // Automatically check and open history modal when a returning customer enters their mobile number
  useEffect(() => {
    const key = normalizeKey(customerPhone);
    const looksComplete =
      (/^01[3-9]\d{8}$/.test(key)) || (key.length >= 11 && key.length <= 15 && !key.startsWith('01'));
    if (!looksComplete || dismissedPhonesRef.current.has(key) || generatedCoupon) return;

    const timer = setTimeout(() => {
      void fetchPastCoupons(customerPhone, false);
    }, 550);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerPhone, generatedCoupon]);

  const handleHistorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchPastCoupons(historyPhone, true);
  };

  const handleGiftSelect = (gift: GiftType, shouldScroll = false) => {
    setGiftType(gift);
    if (shouldScroll) {
      document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg(
        lang === 'bn' ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.'
      );
      return;
    }
    if (friendName.trim().length < 2) {
      setErrorMsg(
        lang === 'bn' ? 'অনুগ্রহ করে বন্ধুর পূর্ণ নাম লিখুন।' : "Please enter your friend's full name."
      );
      return;
    }
    const custDigits = toAsciiDigits(customerPhone);
    const friendDigits = toAsciiDigits(friendPhone);
    if (custDigits.length < 10) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে একটি সঠিক মোবাইল নম্বর লিখুন।'
          : 'Please enter a valid customer mobile number.'
      );
      return;
    }
    if (friendDigits.length < 10) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে বন্ধুর সঠিক মোবাইল নম্বর লিখুন।'
          : "Please enter a valid friend's mobile number."
      );
      return;
    }
    if (custDigits === friendDigits) {
      setErrorMsg(
        lang === 'bn'
          ? 'বন্ধুর মোবাইল নম্বর আপনার নম্বর থেকে ভিন্ন হতে হবে।'
          : "Your friend's mobile number must be different from yours."
      );
      return;
    }
    if (!purchaseConfirmed) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে নিশ্চিত করুন যে আপনি এক কাপ চা ক্রয় করেছেন।'
          : 'Please confirm that you have purchased a cup of tea at DOSTI.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/coupons/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          friendName: friendName.trim(),
          friendPhone: friendPhone.trim(),
          giftType,
          purchaseConfirmed,
        }),
      });
      const text = await response.text();
      let data: { error?: string; coupon?: PublicCoupon } = {};
      try {
        data = text ? (JSON.parse(text) as { error?: string; coupon?: PublicCoupon }) : {};
      } catch {
        data = {};
      }
      if (!response.ok || !data.coupon) {
        setErrorMsg(data.error || 'Could not generate coupon. Please try again.');
        return;
      }
      setGeneratedCoupon(data.coupon);
      onCouponCreated(data.coupon);
      setCustomerName('');
      setCustomerPhone('');
      setFriendName('');
      setFriendPhone('');
      setTimeout(() => {
        document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } catch {
      setErrorMsg(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Network error. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="top" className="w-full">
      {/* Section 1: Hero Split */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-4">
            <div>
              {/* Language Switch + Campaign Kicker */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <span className="text-xs font-medium text-[#6B4423] tracking-wide">
                  {t.hero.eyebrow}
                </span>

                <div
                  className="inline-flex items-center p-1 rounded-lg bg-[#EFE9DC] border border-[#1B3B2B]/10"
                  role="group"
                  aria-label="Language switch"
                >
                  <button
                    type="button"
                    onClick={() => onLangChange('en')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      lang === 'en'
                        ? 'bg-[#1B3B2B] text-[#FBF9F4]'
                        : 'text-[#5A6058] hover:text-[#1B3B2B]'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => onLangChange('bn')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      lang === 'bn'
                        ? 'bg-[#1B3B2B] text-[#FBF9F4]'
                        : 'text-[#5A6058] hover:text-[#1B3B2B]'
                    }`}
                  >
                    বাংলা
                  </button>
                </div>
              </div>

              <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.6rem)] font-semibold leading-[1.15] text-[#1B3B2B] tracking-tight animate-settle stagger-1">
                {t.hero.bengaliHeadline}
              </h1>

              <p className="mt-4 text-sm sm:text-base font-semibold tracking-[0.14em] text-[#C9A24B] animate-settle stagger-2">
                {t.hero.englishTagline}
              </p>

              <p className="mt-5 text-base leading-relaxed text-[#5A6058] max-w-xl animate-settle stagger-3">
                {t.hero.description}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 animate-settle stagger-4">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('lookup')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-transparent border border-[#1B3B2B]/25 text-[#1B3B2B] text-sm font-semibold hover:bg-[#EFE9DC] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.secondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 animate-settle stagger-2">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#1B3B2B] via-[#26503B] to-[#6B4423] shadow-[0_22px_50px_-28px_rgba(27,59,43,0.45)] group">
              <img
                src={HERO_IMG}
                alt="Two steaming ceramic cups of DOSTI spiced milk tea on a walnut table"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              {/* Subtle rising tea steam wisps */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-28 h-32 flex justify-center gap-12 overflow-hidden"
              >
                <span className="w-5 h-24 rounded-full bg-gradient-to-t from-[#FBF9F4]/35 to-transparent blur-md animate-steam-1" />
                <span className="w-6 h-28 rounded-full bg-gradient-to-t from-[#DFC47D]/30 to-transparent blur-md animate-steam-2" />
                <span className="w-5 h-24 rounded-full bg-gradient-to-t from-[#FBF9F4]/30 to-transparent blur-md animate-steam-3" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#12291E]/85 via-[#12291E]/35 to-transparent px-6 py-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#DFC47D]">
                    {lang === 'bn' ? 'এক কাপ কিনুন · এক কাপ উপহার দিন' : 'Buy One Tea · Gift One Free'}
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#FBF9F4] mt-0.5">
                    {lang === 'bn' ? 'প্রতিটি কাপের সাথে একটি মিষ্টি হাসি' : 'Freshly brewed daily at DOSTI'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-step strip below hero */}
        <div className="mt-10 pt-8 border-t border-[#1B3B2B]/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {t.hero.stripItems.map((item, idx) => (
            <div
              key={item.num}
              className={`space-y-1 animate-settle stagger-${idx + 1} transition-transform duration-200 hover:-translate-y-0.5`}
            >
              <p className="font-mono text-xs font-semibold text-[#C9A24B] tabular-nums">
                {item.num}
              </p>
              <h3 className="text-base font-semibold text-[#1D241E]">{item.label}</h3>
              <p className="text-sm text-[#5A6058] leading-snug">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Gift Drinks Showcase + Story */}
      <section id="how-it-works" className="bg-[#EFE9DC]/65 border-y border-[#1B3B2B]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div ref={howRef} className="reveal-section">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B3B2B]">
                {t.howItWorks.title}
              </h2>
              <p className="mt-3 text-base text-[#5A6058]">{t.howItWorks.subtitle}</p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <article
                onClick={() => handleGiftSelect('tea', true)}
                className="group bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="aspect-[4/3] bg-gradient-to-br from-[#EFE9DC] to-[#D8CCB7] overflow-hidden">
                  <img
                    src={TEA_IMG}
                    alt="DOSTI steaming spiced milk tea in a matte cream stoneware cup"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-2.5">
                  <p className="text-xs font-medium text-[#6B4423]">{t.howItWorks.teaMeta}</p>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold text-[#1D241E]">
                      {t.howItWorks.teaTitle}
                    </h3>
                    <span className="text-sm font-semibold text-[#1B3B2B] inline-flex items-center gap-1 whitespace-nowrap">
                      {lang === 'bn' ? 'বেছে নিন' : 'Choose'}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#5A6058]">{t.howItWorks.teaDesc}</p>
                </div>
              </article>

              <article
                onClick={() => handleGiftSelect('coffee', true)}
                className="group bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="aspect-[4/3] bg-gradient-to-br from-[#1B3B2B]/15 to-[#6B4423]/15 overflow-hidden">
                  <img
                    src={COFFEE_IMG}
                    alt="DOSTI artisan latte coffee in a forest green ceramic cup"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-2.5">
                  <p className="text-xs font-medium text-[#6B4423]">{t.howItWorks.coffeeMeta}</p>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold text-[#1D241E]">
                      {t.howItWorks.coffeeTitle}
                    </h3>
                    <span className="text-sm font-semibold text-[#1B3B2B] inline-flex items-center gap-1 whitespace-nowrap">
                      {lang === 'bn' ? 'বেছে নিন' : 'Choose'}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#5A6058]">
                    {t.howItWorks.coffeeDesc}
                  </p>
                </div>
              </article>
            </div>
          </div>

          {/* Story band */}
          <div
            ref={storyRef}
            className="reveal-section grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-6 border-t border-[#1B3B2B]/10"
          >
            <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#1B3B2B]/10 min-h-[260px]">
              <img
                src={STORY_IMG}
                alt="Freshly picked hillside tea leaves in a woven bamboo tray"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B3B2B]">
                {t.howItWorks.storyHeading}
              </h2>
              <p className="text-base leading-relaxed text-[#5A6058] max-w-2xl">
                {t.howItWorks.storyBody}
              </p>
              <ul className="space-y-2.5 pt-2">
                {t.howItWorks.storyDetails.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm text-[#1D241E]">
                    <Check className="w-4 h-4 text-[#1B3B2B] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Friend Treat Registration Form or Generated Digital Coupon */}
      <section id="register" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        {generatedCoupon ? (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-semibold text-[#6B4423] tracking-wider">
                {t.coupon.title}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1B3B2B]">
                {lang === 'bn'
                  ? 'আপনার ফ্রেন্ড ট্রিট কুপন প্রস্তুত!'
                  : 'Your Friend Treat coupon is ready'}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#5A6058]">{t.coupon.subtitle}</p>
            </div>

            <DigitalCouponCard
              coupon={generatedCoupon}
              lang={lang}
              onCreateAnother={() => setGeneratedCoupon(null)}
            />
          </div>
        ) : (
          <div
            ref={registerRef}
            className="reveal-section grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
          >
            <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B3B2B]">
                {t.register.title}
              </h2>
              <p className="text-base leading-relaxed text-[#5A6058]">{t.register.subtitle}</p>
              <p className="text-sm text-[#6B4423] pt-2 border-t border-[#1B3B2B]/12">
                {t.register.privacyNote}
              </p>

              {/* Past coupons lookup by customer mobile number */}
              <div className="pt-5 border-t border-[#1B3B2B]/12 space-y-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1B3B2B]">
                  <History className="w-4 h-4 shrink-0" />
                  <h3>{t.register.historyTitle}</h3>
                </div>
                <p className="text-xs text-[#5A6058] leading-relaxed">
                  {t.register.historySubtitle}
                </p>

                <form onSubmit={handleHistorySubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="historyPhone"
                    type="tel"
                    maxLength={20}
                    value={historyPhone}
                    onChange={(e) => setHistoryPhone(e.target.value)}
                    placeholder={t.register.historyPlaceholder}
                    aria-label={t.register.historyTitle}
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/18 text-sm font-mono tabular-nums text-[#1D241E] placeholder:text-[#5A6058]/65 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
                  />
                  <button
                    type="submit"
                    disabled={historyLoading}
                    className="h-10 px-4 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-xs font-semibold hover:bg-[#26503B] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-65 cursor-pointer"
                  >
                    {historyLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{t.register.historySearching}</span>
                      </>
                    ) : (
                      <span>{t.register.historyBtn}</span>
                    )}
                  </button>
                </form>

                {historyError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-xs text-[#7A1E1E]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{historyError}</span>
                  </div>
                )}

                {historyResults !== null && (
                  <div className="space-y-2.5 animate-settle">
                    {historyResults.length === 0 ? (
                      <p className="text-xs text-[#5A6058] bg-[#EFE9DC]/65 px-3.5 py-3 rounded-xl">
                        {t.register.historyEmpty}
                      </p>
                    ) : (
                      <>
                        <p className="text-xs text-[#5A6058]">
                          <span className="font-semibold text-[#1B3B2B] tabular-nums">
                            {historyResults.length}
                          </span>{' '}
                          {t.register.historyCountSuffix} · {t.register.historyPrivacy}
                        </p>
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {historyResults.map((item) => {
                            const StatusIcon =
                              item.status === 'active'
                                ? CheckCircle2
                                : item.status === 'redeemed'
                                  ? Check
                                  : item.status === 'expired'
                                    ? Clock
                                    : XCircle;
                            return (
                              <button
                                key={item.code}
                                type="button"
                                onClick={() => {
                                  setGeneratedCoupon(item);
                                  setTimeout(() => {
                                    document
                                      .getElementById('register')
                                      ?.scrollIntoView({ behavior: 'smooth' });
                                  }, 40);
                                }}
                                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/14 hover:border-[#1B3B2B]/40 hover:bg-[#EFE9DC]/45 text-left transition-colors cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2.5">
                                    <span className="font-mono text-sm font-semibold text-[#1B3B2B] tabular-nums">
                                      {item.code}
                                    </span>
                                    <span
                                      className={`inline-flex items-center gap-1 text-xs font-medium ${statusColorClasses(
                                        item.status
                                      )}`}
                                    >
                                      <StatusIcon className="w-3 h-3 shrink-0" />
                                      <span>{t.coupon.statuses[item.status]}</span>
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#5A6058] mt-0.5 truncate">
                                    {item.friendName} ·{' '}
                                    {item.giftType === 'tea'
                                      ? t.coupon.freeTea
                                      : t.coupon.freeCoffee}{' '}
                                    · {formatShortDate(item.createdAt, lang)}
                                  </p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-[#1B3B2B] shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {recentCoupons.length > 0 && (
                <div className="pt-4 border-t border-[#1B3B2B]/10 space-y-2.5">
                  <p className="text-xs font-semibold text-[#5A6058]">
                    {lang === 'bn' ? 'এই সেশনে তৈরি কুপন' : 'Created in this visit'}
                  </p>
                  <div className="space-y-2">
                    {recentCoupons.slice(0, 3).map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setGeneratedCoupon(item)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#EFE9DC]/70 hover:bg-[#EFE9DC] text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="font-mono text-sm font-semibold text-[#1B3B2B] tabular-nums">
                            {item.code}
                          </p>
                          <p className="text-xs text-[#5A6058]">
                            {item.friendName} ·{' '}
                            {item.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#1B3B2B] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/14 p-6 sm:p-9 space-y-6 shadow-[0_14px_38px_-26px_rgba(27,59,43,0.22)]"
              >
                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-sm text-[#7A1E1E]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="customerName"
                      className="block text-sm font-medium text-[#1D241E] mb-1.5"
                    >
                      {t.register.customerName}
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.register.customerNamePh}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm text-[#1D241E] placeholder:text-[#5A6058]/65 focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="customerPhone"
                      className="block text-sm font-medium text-[#1D241E] mb-1.5"
                    >
                      {t.register.customerPhone}
                    </label>
                    <input
                      id="customerPhone"
                      type="tel"
                      required
                      maxLength={20}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={t.register.customerPhonePh}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm font-mono tabular-nums text-[#1D241E] placeholder:text-[#5A6058]/65 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
                    />
                    {toAsciiDigits(customerPhone).length >= 10 && (
                      <button
                        type="button"
                        onClick={() => void fetchPastCoupons(customerPhone)}
                        className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B4423] hover:text-[#1B3B2B] underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.register.historyShortcut}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="friendName"
                      className="block text-sm font-medium text-[#1D241E] mb-1.5"
                    >
                      {t.register.friendName}
                    </label>
                    <input
                      id="friendName"
                      type="text"
                      required
                      maxLength={80}
                      value={friendName}
                      onChange={(e) => setFriendName(e.target.value)}
                      placeholder={t.register.friendNamePh}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm text-[#1D241E] placeholder:text-[#5A6058]/65 focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="friendPhone"
                      className="block text-sm font-medium text-[#1D241E] mb-1.5"
                    >
                      {t.register.friendPhone}
                    </label>
                    <input
                      id="friendPhone"
                      type="tel"
                      required
                      maxLength={20}
                      value={friendPhone}
                      onChange={(e) => setFriendPhone(e.target.value)}
                      placeholder={t.register.friendPhonePh}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm font-mono tabular-nums text-[#1D241E] placeholder:text-[#5A6058]/65 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#1D241E] mb-2">
                    {t.register.selectGift}
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setGiftType('tea')}
                      className={`flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                        giftType === 'tea'
                          ? 'bg-[#1B3B2B] text-[#FBF9F4] border-[#1B3B2B]'
                          : 'bg-[#F7F3EA] text-[#1D241E] border-[#1B3B2B]/18 hover:border-[#1B3B2B]/40'
                      }`}
                    >
                      <Leaf className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{t.register.giftTea}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGiftType('coffee')}
                      className={`flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                        giftType === 'coffee'
                          ? 'bg-[#6B4423] text-[#FBF9F4] border-[#6B4423]'
                          : 'bg-[#F7F3EA] text-[#1D241E] border-[#1B3B2B]/18 hover:border-[#6B4423]/50'
                      }`}
                    >
                      <Coffee className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{t.register.giftCoffee}</span>
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-sm text-[#1D241E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={purchaseConfirmed}
                    onChange={(e) => setPurchaseConfirmed(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded accent-[#1B3B2B]"
                  />
                  <span>{t.register.purchaseConfirm}</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors flex items-center justify-center gap-2 disabled:opacity-65 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.register.submitting}</span>
                    </>
                  ) : (
                    <span>{t.register.submit}</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </section>

      <TestimonialsSection lang={lang} />

      <PastHistoryModal
        open={historyModalOpen}
        lang={lang}
        phoneLabel={historyPhone || customerPhone}
        coupons={historyResults ?? []}
        loading={historyLoading}
        error={historyError}
        onClose={() => {
          const key = normalizeKey(historyPhone || customerPhone);
          if (key.length >= 10) dismissedPhonesRef.current.add(key);
          setHistoryModalOpen(false);
        }}
        onSelectCoupon={(coupon) => {
          setHistoryModalOpen(false);
          setGeneratedCoupon(coupon);
          setTimeout(() => {
            document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
          }, 40);
        }}
      />
    </div>
  );
};
