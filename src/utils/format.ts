import type { CouponStatus, Language, PublicCoupon } from '../types';

export function formatShortDate(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function daysUntilExpiry(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(diff / (24 * 60 * 60 * 1000));
}

export function buildWhatsAppShareUrl(coupon: PublicCoupon, lang: Language): string {
  const giftLabel =
    coupon.giftType === 'tea'
      ? lang === 'bn'
        ? 'এক কাপ ফ্রি চা'
        : 'One Free Tea'
      : lang === 'bn'
        ? 'এক কাপ ফ্রি কফি'
        : 'One Free Coffee';

  const expiresFormatted = formatShortDate(coupon.expiresAt, lang);
  const message =
    lang === 'bn'
      ? `DOSTI – ফ্রেন্ড ট্রিট!\nহ্যালো ${coupon.friendName}, ${coupon.customerName} আপনাকে ${giftLabel} উপহার দিয়েছেন।\nকুপন কোড: ${coupon.code}\nমেয়াদ: ${expiresFormatted}\nবন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।`
      : `DOSTI – Friend Treat!\nHi ${coupon.friendName}, ${coupon.customerName} gifted you ${giftLabel} at DOSTI.\nCoupon Code: ${coupon.code}\nValid Until: ${expiresFormatted}\nA little treat. A big smile.`;

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function statusColorClasses(status: CouponStatus): string {
  switch (status) {
    case 'active':
      return 'text-[#1B3B2B]';
    case 'redeemed':
      return 'text-[#6B4423]';
    case 'expired':
      return 'text-[#8C5B12]';
    case 'cancelled':
      return 'text-[#9B2C2C]';
  }
}
