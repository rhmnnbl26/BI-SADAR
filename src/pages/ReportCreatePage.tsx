import React, { useState } from 'react';
import { ArrowLeft, Send, ShieldAlert } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { AssetStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { PhotoUploader } from '../components/ui/PhotoUploader';
import { useApp } from '../context/AppContext';
import { DamageSeverity } from '../types/domain';
import { formatAssetLocation } from '../utils/businessLogic';

const SEVERITIES: DamageSeverity[] = ['Ringan', 'Sedang', 'Berat'];

export const ReportCreatePage: React.FC<{ assetId: string }> = ({
  assetId,
}) => {
  const { currentUser, getAssetById, createDamageReport, navigate } = useApp();
  const asset = getAssetById(assetId);

  const [severity, setSeverity] = useState<DamageSeverity>('Sedang');
  const [description, setDescription] = useState('');
  const [photoRef, setPhotoRef] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  if (!asset) {
    return (
      <AppShell title="Buat Laporan Kerusakan">
        <EmptyState
          title="Aset tidak ditemukan"
          description="Pilih aset terlebih dahulu sebelum mengirim laporan kerusakan."
          action={
            <button
              type="button"
              onClick={() => navigate({ page: 'assets' })}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
            >
              Buka Daftar Aset
            </button>
          }
        />
      </AppShell>
    );
  }

  if (asset.status_aset === 'Nonaktif') {
    return (
      <AppShell title="Buat Laporan Kerusakan">
        <EmptyState
          title="Aset Berstatus Nonaktif"
          description="Aset ini berstatus Nonaktif dan tidak dapat menerima laporan kerusakan baru."
          action={
            <button
              type="button"
              onClick={() =>
                navigate({ page: 'asset-detail', assetId: asset.id })
              }
              className="rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-navy-dark"
            >
              Kembali ke Detail Aset
            </button>
          }
        />
      </AppShell>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const res = createDamageReport({
      asset_id: asset.id,
      severity,
      description,
      photo_ref: photoRef,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Gagal mengirim laporan kerusakan.');
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    if (res.data) {
      navigate({ page: 'report-detail', reportId: res.data.id });
    } else {
      navigate({ page: 'my-reports' });
    }
  };

  const trimmedLength = description.trim().length;

  return (
    <AppShell
      title="Form Laporan Kerusakan"
      subtitle="Laporkan kendala atau kerusakan aset kepada Admin Logistik"
    >
      <div className="max-w-3xl space-y-5">
        <button
          type="button"
          onClick={() => navigate({ page: 'asset-detail', assetId: asset.id })}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Detail Aset
        </button>

        {/* Read-only Asset Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card flex flex-col sm:flex-row sm:items-center gap-4">
          <img
            src={asset.photo_ref}
            alt={asset.asset_name}
            className="h-20 w-28 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-50"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-brand-primary tabular-nums">
                {asset.asset_code}
              </span>
              <AssetStatusBadge status={asset.status_aset} />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {asset.asset_name}
            </h2>
            <p className="text-xs text-slate-500">
              {formatAssetLocation(asset)}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-card space-y-5"
          noValidate
        >
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {formError}
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
            Pelapor tercatat otomatis:{' '}
            <span className="font-semibold text-slate-900">
              {currentUser?.display_name} ({currentUser?.email})
            </span>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Tingkat Kerusakan <span className="text-rose-600">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Tingkat Kerusakan">
              {SEVERITIES.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  role="radio"
                  aria-checked={severity === sev}
                  onClick={() => setSeverity(sev)}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                    severity === sev
                      ? 'border-brand-primary bg-brand-tint text-brand-navy ring-2 ring-brand-primary/15'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="report-desc-input"
                className="text-sm font-medium text-slate-700"
              >
                Keterangan Kerusakan <span className="text-rose-600">*</span>
              </label>
              <span
                className={`text-xs font-medium tabular-nums ${
                  trimmedLength < 10 || trimmedLength > 500
                    ? 'text-slate-500'
                    : 'text-emerald-700'
                }`}
              >
                {trimmedLength}/500 karakter (min. 10)
              </span>
            </div>
            <textarea
              id="report-desc-input"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-describedby={fieldErrors.description ? 'report-desc-error' : undefined}
              placeholder="Jelaskan gejala atau bagian aset yang mengalami kerusakan (10–500 karakter)..."
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                fieldErrors.description
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
              }`}
            />
            {fieldErrors.description && (
              <p id="report-desc-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <PhotoUploader
            label="Foto Bukti Kerusakan"
            value={photoRef}
            onChange={setPhotoRef}
            error={fieldErrors.photo_ref}
            helperText="Wajib dilampirkan. Format JPEG, PNG, atau WebP maksimal 5 MB."
          />

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() =>
                navigate({ page: 'asset-detail', assetId: asset.id })
              }
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-hover transition-colors duration-150"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Kirim Laporan Kerusakan
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
