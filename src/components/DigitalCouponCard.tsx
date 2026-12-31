import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Copy,
  Download,
  FileText,
  Leaf,
  Share2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import type { Language, PublicCoupon } from '../types';
import { getCopy } from '../i18n';
import {
  buildWhatsAppShareUrl,
  daysUntilExpiry,
  formatShortDate,
  statusColorClasses,
} from '../utils/format';
import { downloadCouponAsPdf, downloadCouponAsPng } from '../utils/couponExport';

interface DigitalCouponCardProps {
  coupon: PublicCoupon;
  lang: Language;
  onCreateAnother?: () => void;
}

export const DigitalCouponCard: React.FC<DigitalCouponCardProps> = ({
  coupon,
  lang,
  onCreateAnother,
}) => {
  const t = getCopy(lang);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);

  const daysLeft = daysUntilExpiry(coupon.expiresAt);
  const expiringSoon = coupon.status === 'active' && daysLeft <= 3 && daysLeft > 0;
  const giftLabel = coupon.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee;
  const statusLabel = t.coupon.statuses[coupon.status];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = coupon.code;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.focus();
        el.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(el);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }
      } catch {
        setCopied(false);
      }
    }
  };

  const handleDownloadPng = async () => {
    setExporting('png');
    try {
      await downloadCouponAsPng(coupon, lang);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPdf = async () => {
    setExporting('pdf');
    try {
      await downloadCouponAsPdf(coupon, lang);
    } finally {
      setExporting(null);
    }
  };

  const StatusIcon =
    coupon.status === 'active'
      ? CheckCircle2
      : coupon.status === 'redeemed'
        ? Check
        : coupon.status === 'expired'
          ? Clock
          : XCircle;

  return (
    <div className="w-full max-w-4xl mx-auto animate-coupon-reveal">
      <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/15 shadow-[0_18px_45px_-24px_rgba(27,59,43,0.28)] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-[1.45fr_1fr]">
          {/* Left voucher body */}
          <div className="flex flex-col justify-between">
            <div className="relative overflow-hidden bg-[#1B3B2B] text-[#FBF9F4] px-6 sm:px-8 py-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-transparent via-[#DFC47D]/30 to-transparent animate-gold-sweep"
              />
              <div className="relative flex items-center justify-between gap-4">
                <div className="bg-[#FFFFFF] rounded-xl px-2.5 py-1 ring-1 ring-[#DFC47D]/40 shadow-sm shrink-0">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-31_at_10.43.08_PM_572bc748.jpeg"
                    alt="DOSTI"
                    className="h-10 sm:h-11 w-auto object-contain"
                  />
                </div>
                <span className="text-xs font-medium tracking-wider text-[#DFC47D] whitespace-nowrap">
                  FRIEND TREAT
                </span>
              </div>
              <p className="relative mt-1.5 text-sm text-[#FBF9F4]/80">
                বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।
              </p>
            </div>

            <div className="px-6 sm:px-8 py-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#6B4423] font-medium">{t.coupon.giftLabel}</p>
                  <div className="mt-1 flex items-center gap-2.5">
                    {coupon.giftType === 'tea' ? (
                      <Leaf className="w-5 h-5 text-[#1B3B2B] shrink-0" />
                    ) : (
                      <Coffee className="w-5 h-5 text-[#6B4423] shrink-0" />
                    )}
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D241E]">
                      {giftLabel}
                    </h3>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 text-sm font-semibold ${statusColorClasses(coupon.status)}`}>
                  <StatusIcon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{statusLabel}</span>
                </div>
              </div>

              <div className="coupon-dashed-line w-full" />

              <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <p className="text-xs text-[#5A6058]">{t.coupon.fromLabel}</p>
                  <p className="mt-0.5 font-semibold text-[#1D241E]">{coupon.customerName}</p>
                  <p className="text-xs text-[#5A6058] font-mono tabular-nums">
                    {coupon.customerPhoneMasked}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6058]">{t.coupon.toLabel}</p>
                  <p className="mt-0.5 font-semibold text-[#1D241E]">{coupon.friendName}</p>
                  <p className="text-xs text-[#5A6058] font-mono tabular-nums">
                    {coupon.friendPhoneMasked}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6058]">{t.coupon.issuedLabel}</p>
                  <p className="mt-0.5 font-medium text-[#1D241E] tabular-nums">
                    {formatShortDate(coupon.createdAt, lang)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6058]">{t.coupon.expiresLabel}</p>
                  <p className="mt-0.5 font-medium text-[#1D241E] tabular-nums">
                    {formatShortDate(coupon.expiresAt, lang)}
                  </p>
                </div>
              </div>

              {expiringSoon && (
                <div className="flex items-center gap-2 text-xs font-medium text-[#8C5B12] bg-[#C9A24B]/15 px-3.5 py-2.5 rounded-lg">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {t.coupon.expiryWarning} ({daysLeft}d)
                  </span>
                </div>
              )}

              <p className="text-xs text-[#5A6058]">{t.coupon.verifyHint}</p>
            </div>
          </div>

          {/* Right QR stub */}
          <div className="bg-[#EFE9DC]/65 md:border-l md:border-dashed md:border-[#1B3B2B]/25 border-t border-dashed border-[#1B3B2B]/25 md:border-t-0 px-6 py-7 flex flex-col items-center justify-center text-center gap-4">
            {coupon.qrDataUrl ? (
              <div className="bg-[#FBF9F4] p-3 rounded-xl border border-[#1B3B2B]/12">
                <img
                  src={coupon.qrDataUrl}
                  alt={`QR code for ${coupon.code}`}
                  className="w-44 h-44 object-contain"
                />
              </div>
            ) : (
              <div className="w-44 h-44 rounded-xl border border-[#1B3B2B]/12 bg-[#FBF9F4] flex items-center justify-center text-xs text-[#5A6058]">
                {coupon.code}
              </div>
            )}

            <div>
              <p className="text-xs text-[#5A6058]">{t.coupon.codeLabel}</p>
              <button
                type="button"
                onClick={handleCopy}
                className="mt-1 inline-flex items-center gap-2 font-mono text-xl font-semibold tracking-wider text-[#1B3B2B] hover:text-[#6B4423] transition-colors cursor-pointer"
                title={t.coupon.copyCode}
              >
                <span className="tabular-nums">{coupon.code}</span>
                {copied ? (
                  <Check className="w-4 h-4 text-[#1B3B2B]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#5A6058]" />
                )}
              </button>
              {copied && (
                <p className="text-xs font-medium text-[#1B3B2B] mt-0.5">{t.coupon.copied}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={buildWhatsAppShareUrl(coupon, lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-medium hover:bg-[#26503B] transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.coupon.shareWhatsApp}</span>
          </a>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/20 text-[#1B3B2B] text-sm font-medium hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{exporting === 'png' ? '...' : t.coupon.downloadPng}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={exporting !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/20 text-[#1B3B2B] text-sm font-medium hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>{exporting === 'pdf' ? '...' : t.coupon.downloadPdf}</span>
          </button>
        </div>

        {onCreateAnother && (
          <button
            type="button"
            onClick={onCreateAnother}
            className="text-sm font-medium text-[#6B4423] hover:text-[#1B3B2B] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.coupon.createAnother}
          </button>
        )}
      </div>
    </div>
  );
};
