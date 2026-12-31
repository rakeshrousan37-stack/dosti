import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Copy,
  History,
  Leaf,
  Loader2,
  Share2,
  X,
  XCircle,
} from 'lucide-react';
import type { CouponStatus, Language, PublicCoupon } from '../types';
import { getCopy } from '../i18n';
import {
  buildWhatsAppShareUrl,
  daysUntilExpiry,
  formatDateTime,
  formatShortDate,
  statusColorClasses,
} from '../utils/format';

interface PastHistoryModalProps {
  open: boolean;
  lang: Language;
  phoneLabel: string;
  coupons: PublicCoupon[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSelectCoupon: (coupon: PublicCoupon) => void;
}

export const PastHistoryModal: React.FC<PastHistoryModalProps> = ({
  open,
  lang,
  phoneLabel,
  coupons,
  loading,
  error,
  onClose,
  onSelectCoupon,
}) => {
  const t = getCopy(lang);
  const [statusFilter, setStatusFilter] = useState<'all' | CouponStatus>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStatusFilter('all');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const counts = useMemo(() => {
    let active = 0;
    let redeemed = 0;
    let expired = 0;
    let cancelled = 0;
    let tea = 0;
    let coffee = 0;
    for (const c of coupons) {
      if (c.status === 'active') active += 1;
      else if (c.status === 'redeemed') redeemed += 1;
      else if (c.status === 'expired') expired += 1;
      else if (c.status === 'cancelled') cancelled += 1;
      if (c.giftType === 'tea') tea += 1;
      else coffee += 1;
    }
    return { total: coupons.length, active, redeemed, expired, cancelled, tea, coffee };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    if (statusFilter === 'all') return coupons;
    return coupons.filter((c) => c.status === statusFilter);
  }, [coupons, statusFilter]);

  if (!open) return null;

  const maskedDisplay =
    coupons[0]?.customerPhoneMasked ||
    (phoneLabel.length > 4 ? `${'*'.repeat(Math.max(phoneLabel.length - 4, 4))}${phoneLabel.slice(-4)}` : '****');

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1600);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = code;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.focus();
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1600);
      } catch {
        setCopiedCode(null);
      }
    }
  };

  const filterTabs: Array<{ id: 'all' | CouponStatus; label: string; count: number }> = [
    { id: 'all', label: lang === 'bn' ? 'সব' : 'All', count: counts.total },
    { id: 'active', label: t.coupon.statuses.active, count: counts.active },
    { id: 'redeemed', label: t.coupon.statuses.redeemed, count: counts.redeemed },
    { id: 'expired', label: t.coupon.statuses.expired, count: counts.expired },
    { id: 'cancelled', label: t.coupon.statuses.cancelled, count: counts.cancelled },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#12291E]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="past-history-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/18 shadow-[0_28px_70px_-24px_rgba(18,41,30,0.45)] w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden animate-coupon-reveal">
        {/* Header */}
        <div className="relative overflow-hidden bg-[#1B3B2B] text-[#FBF9F4] px-6 py-5 flex items-start justify-between gap-4 shrink-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-transparent via-[#DFC47D]/25 to-transparent animate-gold-sweep"
          />
          <div className="relative flex items-center gap-3.5 min-w-0">
            <div className="bg-[#FFFFFF] rounded-xl px-2 py-1 ring-1 ring-[#DFC47D]/40 shadow-sm shrink-0">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-31_at_10.43.08_PM_572bc748.jpeg"
                alt="DOSTI"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DFC47D]">
                <History className="w-3.5 h-3.5 shrink-0" />
                <span>DOSTI · {maskedDisplay}</span>
              </div>
              <h2
                id="past-history-modal-title"
                className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#FBF9F4] truncate"
              >
                {lang === 'bn' ? 'আপনার ফ্রেন্ড ট্রিট ইতিহাস' : 'Friend Treat Gift History'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center text-[#FBF9F4]/85 hover:text-[#FBF9F4] hover:bg-[#FBF9F4]/12 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary KPI row */}
        {!loading && !error && coupons.length > 0 && (
          <div className="bg-[#EFE9DC]/65 border-b border-[#1B3B2B]/10 px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 shrink-0">
            <div>
              <p className="text-xs text-[#5A6058]">
                {lang === 'bn' ? 'মোট উপহার' : 'Total Gifts'}
              </p>
              <p className="font-display text-2xl font-semibold text-[#1B3B2B] tabular-nums">
                {counts.total}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5A6058]">{t.coupon.statuses.active}</p>
              <p className="font-display text-2xl font-semibold text-[#1B3B2B] tabular-nums">
                {counts.active}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5A6058]">{t.coupon.statuses.redeemed}</p>
              <p className="font-display text-2xl font-semibold text-[#6B4423] tabular-nums">
                {counts.redeemed}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5A6058]">
                {lang === 'bn' ? 'চা / কফি' : 'Tea / Coffee'}
              </p>
              <p className="font-display text-2xl font-semibold text-[#1D241E] tabular-nums">
                {counts.tea} / {counts.coffee}
              </p>
            </div>
          </div>
        )}

        {/* Filter bar */}
        {!loading && !error && coupons.length > 0 && (
          <div className="px-6 pt-4 pb-3 flex items-center gap-1.5 overflow-x-auto border-b border-[#1B3B2B]/8 shrink-0">
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1B3B2B] text-[#FBF9F4]'
                      : 'bg-[#EFE9DC]/70 text-[#5A6058] hover:text-[#1B3B2B] hover:bg-[#EFE9DC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="tabular-nums opacity-80">{tab.count}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5">
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[#5A6058]">
              <Loader2 className="w-6 h-6 animate-spin text-[#1B3B2B]" />
              <span>
                {lang === 'bn' ? 'আপনার আগের কুপনগুলো খোঁজা হচ্ছে...' : 'Loading your past coupons...'}
              </span>
            </div>
          )}

          {!loading && error && (
            <div className="px-4 py-4 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-sm text-[#7A1E1E]">
              {error}
            </div>
          )}

          {!loading && !error && coupons.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <History className="w-8 h-8 text-[#1B3B2B]/35 mx-auto" />
              <p className="text-sm font-medium text-[#1D241E]">{t.register.historyEmpty}</p>
              <p className="text-xs text-[#5A6058]">
                {lang === 'bn'
                  ? 'ফর্ম পূরণ করে আপনার প্রথম ফ্রেন্ড ট্রিট কুপন তৈরি করুন।'
                  : 'Complete the registration form to generate your first Friend Treat coupon.'}
              </p>
            </div>
          )}

          {!loading && !error && coupons.length > 0 && filteredCoupons.length === 0 && (
            <p className="py-10 text-center text-sm text-[#5A6058]">
              {lang === 'bn'
                ? 'এই স্ট্যাটাসে কোনো কুপন পাওয়া যায়নি।'
                : 'No coupons match this status filter.'}
            </p>
          )}

          {!loading &&
            !error &&
            filteredCoupons.map((item) => {
              const StatusIcon =
                item.status === 'active'
                  ? CheckCircle2
                  : item.status === 'redeemed'
                    ? Check
                    : item.status === 'expired'
                      ? Clock
                      : XCircle;
              const daysLeft = daysUntilExpiry(item.expiresAt);
              const expiringSoon = item.status === 'active' && daysLeft > 0 && daysLeft <= 3;
              const giftLabel = item.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee;

              return (
                <article
                  key={item.code}
                  className="bg-[#F7F3EA] rounded-xl border border-[#1B3B2B]/12 p-4 sm:p-5 space-y-3.5 transition-colors hover:border-[#1B3B2B]/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-semibold text-[#1B3B2B] tabular-nums tracking-wide">
                          {item.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(item.code)}
                          className="inline-flex items-center gap-1 text-xs text-[#5A6058] hover:text-[#1B3B2B] transition-colors cursor-pointer"
                          title={t.coupon.copyCode}
                        >
                          {copiedCode === item.code ? (
                            <Check className="w-3.5 h-3.5 text-[#1B3B2B]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-[#5A6058] mt-0.5 inline-flex items-center gap-1.5">
                        {item.giftType === 'tea' ? (
                          <Leaf className="w-3.5 h-3.5 text-[#1B3B2B] shrink-0" />
                        ) : (
                          <Coffee className="w-3.5 h-3.5 text-[#6B4423] shrink-0" />
                        )}
                        <span>{giftLabel}</span>
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusColorClasses(
                        item.status
                      )}`}
                    >
                      <StatusIcon className="w-4 h-4 shrink-0" />
                      <span>{t.coupon.statuses[item.status]}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2.5 border-t border-[#1B3B2B]/10">
                    <div>
                      <p className="text-[#5A6058]">{t.coupon.toLabel}</p>
                      <p className="font-semibold text-[#1D241E] mt-0.5">{item.friendName}</p>
                      <p className="font-mono text-[#5A6058] tabular-nums">
                        {item.friendPhoneMasked}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5A6058]">{t.coupon.issuedLabel}</p>
                      <p className="font-medium text-[#1D241E] mt-0.5 tabular-nums">
                        {formatShortDate(item.createdAt, lang)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5A6058]">{t.coupon.expiresLabel}</p>
                      <p className="font-medium text-[#1D241E] mt-0.5 tabular-nums">
                        {formatShortDate(item.expiresAt, lang)}
                      </p>
                    </div>
                  </div>

                  {item.redeemedAt && (
                    <p className="text-xs text-[#6B4423]">
                      {lang === 'bn' ? 'রিডিমের সময়: ' : 'Redeemed: '}
                      <span className="tabular-nums">{formatDateTime(item.redeemedAt, lang)}</span>
                    </p>
                  )}

                  {item.cancelledReason && (
                    <p className="text-xs text-[#9B2C2C]">
                      {lang === 'bn' ? 'বাতিলের কারণ: ' : 'Reason: '}
                      {item.cancelledReason}
                    </p>
                  )}

                  {expiringSoon && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#8C5B12] bg-[#C9A24B]/15 px-3 py-2 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {t.coupon.expiryWarning} ({daysLeft}d)
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectCoupon(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B3B2B] text-[#FBF9F4] text-xs font-semibold hover:bg-[#26503B] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                    >
                      <span>{lang === 'bn' ? 'QR কুপন দেখুন' : 'Open QR Coupon'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {item.status === 'active' && (
                      <a
                        href={buildWhatsAppShareUrl(item, lang)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FBF9F4] border border-[#1B3B2B]/18 text-[#1B3B2B] text-xs font-semibold hover:bg-[#EFE9DC] transition-colors whitespace-nowrap"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{t.coupon.shareWhatsApp}</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#EFE9DC]/55 border-t border-[#1B3B2B]/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#5A6058]">{t.register.historyPrivacy}</p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#FBF9F4] border border-[#1B3B2B]/20 text-xs font-semibold text-[#1B3B2B] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'নতুন ট্রিট পাঠান' : 'Continue Registration'}
          </button>
        </div>
      </div>
    </div>
  );
};
