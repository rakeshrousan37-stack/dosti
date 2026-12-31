import { jsPDF } from 'jspdf';
import type { Language, PublicCoupon } from '../types';
import { formatShortDate } from './format';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load QR image'));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderCouponToCanvas(
  coupon: PublicCoupon,
  lang: Language
): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;

  const width = 1080;
  const height = 600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // Outer warm cream frame
  ctx.fillStyle = '#EFE9DC';
  ctx.fillRect(0, 0, width, height);

  // Main card surface
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 24);
  ctx.fillStyle = '#FBF9F4';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(27, 59, 43, 0.16)';
  ctx.stroke();

  // Left forest-green header strip
  ctx.save();
  drawRoundedRect(ctx, 28, 28, 690, height - 56, 24);
  ctx.clip();
  ctx.fillStyle = '#1B3B2B';
  ctx.fillRect(28, 28, 690, 146);
  ctx.restore();

  // Right accent border line (perforation seam)
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(718, 52);
  ctx.lineTo(718, height - 52);
  ctx.strokeStyle = 'rgba(27, 59, 43, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Perforation notch circles
  ctx.fillStyle = '#EFE9DC';
  ctx.beginPath();
  ctx.arc(718, 28, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(718, height - 28, 16, 0, Math.PI * 2);
  ctx.fill();

  // Brand logo + header copy
  let logoDrawn = false;
  try {
    const logoImg = await loadImage('/assets/aistudio/WhatsApp_Image_2026-12-31_at_10.43.08_PM_572bc748.jpeg');
    const padX = 12;
    const padY = 6;
    const logoH = 76;
    const logoW = Math.round((logoImg.naturalWidth / Math.max(logoImg.naturalHeight, 1)) * logoH) || 114;
    const plateW = logoW + padX * 2;
    const plateH = logoH + padY * 2;
    ctx.save();
    drawRoundedRect(ctx, 64, 52, plateW, plateH, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(223, 196, 125, 0.5)';
    ctx.stroke();
    ctx.drawImage(logoImg, 64 + padX, 52 + padY, logoW, logoH);
    ctx.restore();

    const textX = 64 + plateW + 24;
    ctx.fillStyle = '#DFC47D';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FRIEND TREAT  ·  DIGITAL GIFT COUPON', textX, 88);
    ctx.fillStyle = 'rgba(251, 249, 244, 0.88)';
    ctx.font = '400 20px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।', textX, 124);
    logoDrawn = true;
  } catch {
    logoDrawn = false;
  }

  if (!logoDrawn) {
    ctx.fillStyle = '#DFC47D';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FRIEND TREAT  ·  DIGITAL GIFT COUPON', 68, 76);

    ctx.fillStyle = '#FBF9F4';
    ctx.font = '600 44px "Fraunces", Georgia, serif';
    ctx.fillText('DOSTI', 68, 128);

    ctx.fillStyle = 'rgba(251, 249, 244, 0.85)';
    ctx.font = '400 20px "Hind Siliguri", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('বন্ধুকে চা খাওয়াও, আনন্দ ছড়িয়ে দাও।', 68, 158);
  }

  // Gift title
  const giftLabel =
    coupon.giftType === 'tea'
      ? lang === 'bn'
        ? 'এক কাপ ফ্রি চা'
        : 'One Free Tea'
      : lang === 'bn'
        ? 'এক কাপ ফ্রি কফি'
        : 'One Free Coffee';

  ctx.fillStyle = '#6B4423';
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'bn' ? 'উপহারের পানীয়' : 'COMPLIMENTARY DRINK', 68, 224);

  ctx.fillStyle = '#1D241E';
  ctx.font = '600 46px "Fraunces", "Hind Siliguri", Georgia, serif';
  ctx.fillText(giftLabel, 68, 276);

  // Hairline divider
  ctx.fillStyle = 'rgba(27, 59, 43, 0.12)';
  ctx.fillRect(68, 304, 608, 1);

  // Two-column metadata
  ctx.fillStyle = '#5A6058';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'bn' ? 'উপহারদাতা' : 'GIFTED BY', 68, 344);
  ctx.fillText(lang === 'bn' ? 'বন্ধুর নাম' : 'FOR FRIEND', 370, 344);

  ctx.fillStyle = '#1D241E';
  ctx.font = '600 24px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  ctx.fillText(coupon.customerName.slice(0, 22), 68, 378);
  ctx.fillText(coupon.friendName.slice(0, 22), 370, 378);

  ctx.fillStyle = '#5A6058';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'bn' ? 'তৈরির তারিখ' : 'ISSUED', 68, 432);
  ctx.fillText(lang === 'bn' ? 'মেয়াদ শেষ' : 'EXPIRES', 250, 432);
  ctx.fillText(lang === 'bn' ? 'স্ট্যাটাস' : 'STATUS', 432, 432);

  ctx.fillStyle = '#1D241E';
  ctx.font = '500 19px "Plus Jakarta Sans", "Hind Siliguri", sans-serif';
  ctx.fillText(formatShortDate(coupon.createdAt, lang), 68, 464);
  ctx.fillText(formatShortDate(coupon.expiresAt, lang), 250, 464);

  ctx.fillStyle =
    coupon.status === 'active'
      ? '#1B3B2B'
      : coupon.status === 'redeemed'
        ? '#6B4423'
        : coupon.status === 'expired'
          ? '#8C5B12'
          : '#9B2C2C';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(coupon.status.toUpperCase(), 432, 464);

  // Subtle footer line
  ctx.fillStyle = '#5A6058';
  ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A LITTLE TREAT. A BIG SMILE.  ·  Single redemption at DOSTI counter.', 68, 530);

  // Right stub: QR + Coupon code
  ctx.fillStyle = '#6B4423';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(lang === 'bn' ? 'কাউন্টারে স্ক্যান করুন' : 'SCAN AT COUNTER', 884, 96);

  if (coupon.qrDataUrl) {
    try {
      const qrImg = await loadImage(coupon.qrDataUrl);
      ctx.fillStyle = '#FBF9F4';
      drawRoundedRect(ctx, 764, 118, 240, 240, 16);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(27, 59, 43, 0.14)';
      ctx.stroke();
      ctx.drawImage(qrImg, 774, 128, 220, 220);
    } catch {
      ctx.strokeStyle = 'rgba(27, 59, 43, 0.2)';
      ctx.strokeRect(774, 128, 220, 220);
    }
  }

  ctx.fillStyle = '#5A6058';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'bn' ? 'কুপন কোড' : 'COUPON CODE', 884, 412);

  ctx.fillStyle = '#1B3B2B';
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillText(coupon.code, 884, 452);

  ctx.fillStyle = '#C9A24B';
  ctx.fillRect(804, 474, 160, 2);

  ctx.fillStyle = '#5A6058';
  ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DOSTI TEA HOUSE', 884, 514);

  ctx.textAlign = 'left';
  return canvas;
}

export async function downloadCouponAsPng(coupon: PublicCoupon, lang: Language): Promise<void> {
  const canvas = await renderCouponToCanvas(coupon, lang);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = `DOSTI-${coupon.code}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadCouponAsPdf(coupon: PublicCoupon, lang: Language): Promise<void> {
  const canvas = await renderCouponToCanvas(coupon, lang);
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [180, 100],
  });
  pdf.addImage(imgData, 'PNG', 0, 0, 180, 100);
  pdf.save(`DOSTI-${coupon.code}.pdf`);
}
