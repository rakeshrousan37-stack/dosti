import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, Upload, AlertCircle } from 'lucide-react';
import type { Language } from '../types';
import { getCopy } from '../i18n';

interface QrScannerBoxProps {
  lang: Language;
  onDetected: (code: string) => void;
}

function extractCouponCode(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase();
  const match = cleaned.match(/(?:DS|CK)-[A-Z0-9]{4}-[A-Z0-9]{4}/);
  return match ? match[0] : null;
}

export const QrScannerBox: React.FC<QrScannerBoxProps> = ({ lang, onDetected }) => {
  const t = getCopy(lang);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  };

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, []);

  const tickScan = () => {
    if (!mountedRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (qr && qr.data) {
          const code = extractCouponCode(qr.data);
          if (code) {
            stopCamera();
            onDetected(code);
            return;
          }
        }
      }
    }
    rafRef.current = requestAnimationFrame(tickScan);
  };

  const startCamera = async () => {
    setScanError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScanError(
        lang === 'bn'
          ? 'এই ব্রাউজারে ক্যামেরা সুবিধা নেই। অনুগ্রহ করে কুপন ছবি আপলোড করুন।'
          : 'Camera access is not available in this browser. Upload a coupon image instead.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setScanning(true);
      requestAnimationFrame(() => {
        if (videoRef.current && mountedRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          void videoRef.current.play().then(() => {
            if (mountedRef.current) {
              rafRef.current = requestAnimationFrame(tickScan);
            }
          });
        }
      });
    } catch {
      if (!mountedRef.current) return;
      setScanError(
        lang === 'bn'
          ? 'ক্যামেরা চালু করা যায়নি। অনুগ্রহ করে অনুমতি দিন অথবা কুপন ছবি আপলোড করুন।'
          : 'Unable to open camera. Grant permission or upload a saved coupon image.'
      );
      stopCamera();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setScanError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (qr && qr.data) {
          const code = extractCouponCode(qr.data);
          if (code) {
            onDetected(code);
            return;
          }
        }
        setScanError(
          lang === 'bn'
            ? 'এই ছবিতে কোনো বৈধ DOSTI QR কোড পাওয়া যায়নি।'
            : 'No valid DOSTI QR code was detected in that image.'
        );
      };
      img.onerror = () => {
        setScanError(
          lang === 'bn' ? 'ছবিটি পড়া যায়নি।' : 'Could not read the uploaded image.'
        );
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        {!scanning ? (
          <button
            type="button"
            onClick={startCamera}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/20 text-sm font-medium text-[#1B3B2B] hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{t.admin.verify.startScan}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9B2C2C] text-[#FBF9F4] text-sm font-medium hover:bg-[#7A1E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CameraOff className="w-4 h-4" />
            <span>{t.admin.verify.stopScan}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/20 text-sm font-medium text-[#1B3B2B] hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{t.admin.verify.uploadQr}</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>

      {scanError && (
        <div className="flex items-start gap-2 text-xs text-[#7A1E1E] bg-[#9B2C2C]/10 border border-[#9B2C2C]/20 rounded-xl px-3.5 py-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{scanError}</span>
        </div>
      )}

      {scanning && (
        <div className="relative max-w-sm rounded-2xl overflow-hidden border-2 border-[#1B3B2B] bg-[#12291E]">
          <video ref={videoRef} className="w-full h-64 object-cover" muted />
          <div className="pointer-events-none absolute inset-6 border border-[#DFC47D]/70 rounded-xl" />
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
