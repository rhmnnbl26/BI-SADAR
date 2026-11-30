import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Keyboard,
  QrCode,
  RefreshCw,
  Search,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useApp } from '../context/AppContext';
import { normalizeQrCode } from '../utils/businessLogic';

interface BarcodeDetectorResult {
  rawValue?: string;
}

interface BarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<BarcodeDetectorResult[]>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: {
      formats?: string[];
    }) => BarcodeDetectorInstance;
  }
}

export const ScanQrPage: React.FC = () => {
  const { assets, navigate, addToast } = useApp();

  const [manualQr, setManualQr] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scanLockedRef = useRef(false);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const processQrValue = (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setLookupError('Masukkan atau pindai nilai QR Code terlebih dahulu.');
      return;
    }

    const found = assets.find(
      (a) => normalizeQrCode(a.barcode_value) === normalizeQrCode(trimmed)
    );

    if (found) {
      setLookupError(null);
      stopCamera();
      addToast({
        variant: 'success',
        title: 'QR Code Ditemukan',
        message: `Membuka detail ${found.asset_name} (${found.asset_code}).`,
      });
      navigate({ page: 'asset-detail', assetId: found.id });
    } else {
      stopCamera();
      setLookupError(
        `QR Code "${trimmed}" tidak cocok dengan aset mana pun. Silakan coba pindai ulang atau periksa kode manual.`
      );
    }
  };

  const startCameraScan = async () => {
    setLookupError(null);
    setCameraMessage(null);
    scanLockedRef.current = false;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraMessage(
        'Browser atau perangkat ini tidak menyediakan akses kamera. Gunakan input manual di samping.'
      );
      return;
    }

    const BarcodeDetectorCtor = window.BarcodeDetector;
    if (!BarcodeDetectorCtor) {
      setCameraMessage(
        'API deteksi QR bawaan browser (BarcodeDetector) tidak tersedia pada browser ini. Gunakan input manual QR Code atau daftar kode di samping.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });

      const scanFrame = async () => {
        if (!videoRef.current || scanLockedRef.current || !streamRef.current) {
          return;
        }
        try {
          if (videoRef.current.readyState >= 2) {
            const detected = await detector.detect(videoRef.current);
            if (detected.length > 0 && detected[0].rawValue) {
              scanLockedRef.current = true;
              processQrValue(detected[0].rawValue);
              return;
            }
          }
        } catch {
          // Ignore single frame detection error and continue polling
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      stopCamera();
      setCameraMessage(
        'Izin kamera ditolak atau kamera tidak ditemukan. Izinkan akses kamera pada browser Anda atau gunakan input manual QR Code.'
      );
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processQrValue(manualQr);
  };

  const quickQrShortcuts = [
    { label: 'AC Rapat Utama (Rusak)', code: 'QR-BI-CRB-001' },
    { label: 'Server Rack (Baik)', code: 'QR-BI-CRB-002' },
    { label: 'Genset (Pemeliharaan)', code: 'QR-BI-CRB-004' },
    { label: 'Printer Lama (Nonaktif)', code: 'QR-BI-CRB-019' },
  ];

  return (
    <AppShell
      title="Scan QR Code Aset"
      subtitle="Pindai label QR aset menggunakan kamera atau input kode secara manual"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Camera Scanner Area */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-brand-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Pemindai Kamera QR Code
              </h2>
            </div>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
              Format: QR Code
            </span>
          </div>

          <div className="relative flex min-h-[280px] sm:min-h-[340px] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-white">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${
                cameraActive ? 'block' : 'hidden'
              }`}
            />

            {cameraActive ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-48 w-48 rounded-xl border-2 border-blue-400 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
              </div>
            ) : (
              <div className="p-6 text-center max-w-sm space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-blue-200">
                  <QrCode className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold">
                  Kamera Belum Aktif
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Tekan tombol di bawah untuk mengaktifkan kamera perangkat dan
                  memindai label QR Code aset.
                </p>
              </div>
            )}
          </div>

          {cameraMessage && (
            <div
              role="alert"
              className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
              <span>{cameraMessage}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCameraScan}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-hover transition-colors duration-150"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Mulai Scan Kamera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors duration-150"
              >
                <CameraOff className="h-4 w-4" aria-hidden="true" />
                Hentikan Kamera
              </button>
            )}
          </div>
        </div>

        {/* Manual Input Fallback & Quick Lookup */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleManualSubmit}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4"
          >
            <div className="flex items-center gap-2">
              <Keyboard className="h-5 w-5 text-brand-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Input Manual Kode QR
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Masukkan nilai kode QR yang tertera pada stiker aset apabila
              kamera tidak tersedia.
            </p>

            <div>
              <label
                htmlFor="manual-qr-input"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Nilai QR Code
              </label>
              <input
                id="manual-qr-input"
                type="text"
                value={manualQr}
                onChange={(e) => {
                  setManualQr(e.target.value);
                  setLookupError(null);
                }}
                placeholder="Contoh: QR-BI-CRB-001"
                className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3.5 py-2 font-mono text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>

            {lookupError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 space-y-2"
              >
                <p className="font-medium">{lookupError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setLookupError(null);
                    setManualQr('');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-brand-navy underline"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Coba Lagi
                </button>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-navy-dark transition-colors duration-150"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Cari &amp; Buka Detail Aset
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Akses Cepat Kode QR Aset
            </h3>
            <p className="text-xs text-slate-500">
              Pilih salah satu label QR di bawah untuk langsung membuka detail
              aset terkait.
            </p>
            <div className="space-y-2">
              {quickQrShortcuts.map((sample) => (
                <button
                  key={sample.code}
                  type="button"
                  onClick={() => {
                    setManualQr(sample.code);
                    processQrValue(sample.code);
                  }}
                  className="flex w-full min-h-[44px] items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-left hover:border-brand-primary hover:bg-brand-tint/60 transition-colors duration-150"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {sample.label}
                    </p>
                    <p className="font-mono text-[11px] text-brand-primary">
                      {sample.code}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-brand-navy">
                    Buka →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
