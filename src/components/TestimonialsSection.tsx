import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Coffee, Leaf, Loader2, Quote, Star } from 'lucide-react';
import type { GiftType, Language, Testimonial } from '../types';
import { getCopy } from '../i18n';
import { formatShortDate } from '../utils/format';

interface TestimonialsSectionProps {
  lang: Language;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ lang }) => {
  const t = getCopy(lang);
  const tr = t.testimonials;
  const sectionRef = useRef<HTMLDivElement | null>(null);

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [favoriteDrink, setFavoriteDrink] = useState<GiftType>('tea');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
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
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/testimonials');
        if (!res.ok) return;
        const data = (await res.json()) as {
          testimonials?: Testimonial[];
          totalCount?: number;
          averageRating?: number;
        };
        if (active) {
          setTestimonials(data.testimonials ?? []);
          setTotalCount(data.totalCount ?? 0);
          setAverageRating(data.averageRating ?? 0);
        }
      } catch {
        // Keep empty state gracefully if network call fails
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = customerName.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setErrorMsg(tr.nameError);
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg(tr.messageError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: trimmedName,
          favoriteDrink,
          rating,
          message: trimmedMessage,
        }),
      });
      const data = (await res.json()) as { error?: string; testimonial?: Testimonial };
      if (!res.ok || !data.testimonial) {
        setErrorMsg(data.error || 'Could not post your story. Please try again.');
        return;
      }

      const added = data.testimonial;
      setTestimonials((prev) => [added, ...prev].slice(0, 24));
      const newCount = totalCount + 1;
      const newAvg =
        totalCount > 0 ? Math.round(((averageRating * totalCount + added.rating) / newCount) * 10) / 10 : added.rating;
      setTotalCount(newCount);
      setAverageRating(newAvg);

      setCustomerName('');
      setMessage('');
      setFavoriteDrink('tea');
      setRating(5);
      setSuccessMsg(tr.success);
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

  const activeStarDisplay = hoverRating || rating;

  return (
    <section
      id="stories"
      className="bg-[#EFE9DC]/60 border-t border-[#1B3B2B]/10 py-16 lg:py-24"
    >
      <div ref={sectionRef} className="reveal-section max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#6B4423] tracking-wide">{tr.eyebrow}</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1B3B2B]">
              {tr.title}
            </h2>
            <p className="mt-3 text-base text-[#5A6058]">{tr.subtitle}</p>
          </div>

          {totalCount > 0 && (
            <div className="flex items-center gap-3 pt-2 md:pt-0 shrink-0">
              <div className="inline-flex items-center gap-1 text-[#C9A24B]" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= Math.round(averageRating) ? 'fill-[#C9A24B] text-[#C9A24B]' : 'text-[#C9A24B]/35'
                    }`}
                  />
                ))}
              </div>
              <div className="text-sm">
                <span className="font-display text-xl font-semibold text-[#1B3B2B] tabular-nums">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-[#5A6058] ml-2 tabular-nums">
                  · {totalCount} {tr.storiesSuffix}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Main split: Submission Form + Stories Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Form card */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/14 p-6 sm:p-7 space-y-5 shadow-[0_14px_38px_-26px_rgba(27,59,43,0.2)]"
          >
            <h3 className="font-display text-xl font-semibold text-[#1B3B2B]">{tr.formTitle}</h3>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-xs text-[#7A1E1E]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#1B3B2B]/10 border border-[#1B3B2B]/22 text-xs font-medium text-[#1B3B2B]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="testimonialName"
                className="block text-sm font-medium text-[#1D241E] mb-1.5"
              >
                {tr.nameLabel}
              </label>
              <input
                id="testimonialName"
                type="text"
                required
                maxLength={60}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={tr.namePh}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm text-[#1D241E] placeholder:text-[#5A6058]/65 focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <span className="block text-sm font-medium text-[#1D241E] mb-1.5">
                  {tr.drinkLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFavoriteDrink('tea')}
                    className={`h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      favoriteDrink === 'tea'
                        ? 'bg-[#1B3B2B] text-[#FBF9F4] border-[#1B3B2B]'
                        : 'bg-[#F7F3EA] text-[#1D241E] border-[#1B3B2B]/18 hover:border-[#1B3B2B]/40'
                    }`}
                  >
                    <Leaf className="w-3.5 h-3.5 shrink-0" />
                    <span>{tr.drinkTea}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFavoriteDrink('coffee')}
                    className={`h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      favoriteDrink === 'coffee'
                        ? 'bg-[#6B4423] text-[#FBF9F4] border-[#6B4423]'
                        : 'bg-[#F7F3EA] text-[#1D241E] border-[#1B3B2B]/18 hover:border-[#6B4423]/45'
                    }`}
                  >
                    <Coffee className="w-3.5 h-3.5 shrink-0" />
                    <span>{tr.drinkCoffee}</span>
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#1D241E] mb-1.5">
                  {tr.ratingLabel}
                </span>
                <div
                  className="h-10 inline-flex items-center gap-1 px-2 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoverRating(starValue)}
                      onClick={() => setRating(starValue)}
                      aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 transition-colors ${
                          starValue <= activeStarDisplay
                            ? 'fill-[#C9A24B] text-[#C9A24B]'
                            : 'text-[#5A6058]/35'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="testimonialMessage"
                  className="block text-sm font-medium text-[#1D241E]"
                >
                  {tr.messageLabel}
                </label>
                <span className="text-[11px] font-mono text-[#5A6058] tabular-nums">
                  {message.length}/360
                </span>
              </div>
              <textarea
                id="testimonialMessage"
                rows={4}
                required
                maxLength={360}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={tr.messagePh}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm text-[#1D241E] placeholder:text-[#5A6058]/65 resize-none focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35 focus:border-[#1B3B2B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors flex items-center justify-center gap-2 disabled:opacity-65 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{tr.submitting}</span>
                </>
              ) : (
                <span>{tr.submit}</span>
              )}
            </button>
          </form>

          {/* Stories list */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 py-16 flex items-center justify-center gap-2 text-sm text-[#5A6058]">
                <Loader2 className="w-4 h-4 animate-spin text-[#1B3B2B]" />
                <span>Loading...</span>
              </div>
            ) : testimonials.length === 0 ? (
              <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 px-6 py-16 text-center space-y-2.5">
                <Quote className="w-8 h-8 text-[#C9A24B]/65 mx-auto" />
                <h3 className="font-display text-xl font-semibold text-[#1B3B2B]">
                  {tr.emptyTitle}
                </h3>
                <p className="text-sm text-[#5A6058] max-w-md mx-auto leading-relaxed">
                  {tr.emptyBody}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {testimonials.map((item) => (
                  <article
                    key={item.id}
                    className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-6 flex flex-col justify-between gap-5 animate-settle transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className="inline-flex items-center gap-0.5"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= item.rating
                                  ? 'fill-[#C9A24B] text-[#C9A24B]'
                                  : 'text-[#5A6058]/25'
                              }`}
                            />
                          ))}
                        </div>
                        <Quote className="w-4 h-4 text-[#C9A24B]/55 shrink-0" />
                      </div>
                      <p className="text-sm leading-relaxed text-[#1D241E]">
                        “{item.message}”
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#1B3B2B]/10 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1B3B2B] truncate">
                          {item.customerName}
                        </p>
                        <p className="text-[#5A6058] tabular-nums mt-0.5">
                          {formatShortDate(item.createdAt, lang)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-medium text-[#6B4423] shrink-0">
                        {item.favoriteDrink === 'tea' ? (
                          <Leaf className="w-3.5 h-3.5 text-[#1B3B2B]" />
                        ) : (
                          <Coffee className="w-3.5 h-3.5 text-[#6B4423]" />
                        )}
                        <span>{item.favoriteDrink === 'tea' ? tr.drinkTea : tr.drinkCoffee}</span>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
