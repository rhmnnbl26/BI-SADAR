import React, { useMemo, useState } from 'react';
import { Eye, FileWarning, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { SeverityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { PhotoUploader } from '../components/ui/PhotoUploader';
import { useApp } from '../context/AppContext';
import { DamageSeverity } from '../types/domain';
import { formatDateTimeId } from '../utils/businessLogic';

const SEVERITIES: DamageSeverity[] = ['Ringan', 'Sedang', 'Berat'];

function formatFindingActionLabel(actionType: string | null): string {
  switch (actionType) {
    case 'update_status':
      return 'Status aset diperbarui';
    case 'create_maintenance':
      return 'Jadwal maintenance dibuat';
    case 'direct_handling':
      return 'Penanganan langsung dicatat';
    default:
      return 'Belum ada tindakan lanjutan';
  }
}

export const FindingsPage: React.FC = () => {
  const {
    assets,
    findings,
    getAssetById,
    createInternalFinding,
    navigate,
  } = useApp();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [assetId, setAssetId] = useState(
    assets.find((a) => a.status_aset !== 'Nonaktif')?.id ?? ''
  );
  const [severity, setSeverity] = useState<DamageSeverity>('Sedang');
  const [description, setDescription] = useState('');
  const [photoRef, setPhotoRef] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const activeAssets = useMemo(
    () => assets.filter((a) => a.status_aset !== 'Nonaktif'),
    [assets]
  );

  const filteredFindings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return findings
      .filter((f) => {
        if (!q) return true;
        const asset = getAssetById(f.asset_id);
        const hay = [
          f.finding_number,
          f.description,
          asset?.asset_name ?? '',
          asset?.asset_code ?? '',
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [findings, search, getAssetById]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const res = createInternalFinding({
      asset_id: assetId,
      severity,
      description,
      photo_ref: photoRef,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Gagal menyimpan Temuan Internal.');
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    setModalOpen(false);
    setDescription('');
    setPhotoRef('');
    if (res.data) {
      navigate({ page: 'finding-detail', findingId: res.data.id });
    }
  };

  return (
    <AppShell
      title="Temuan Internal Admin"
      subtitle="Pencatatan temuan hasil inspeksi internal aset KPwBI Cirebon"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari temuan internal"
              placeholder="Cari nomor temuan, aset, atau ringkasan temuan..."
              className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-sm focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setFieldErrors({});
              setModalOpen(true);
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-primary-hover transition-colors duration-150"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Catat Temuan Internal
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
          Temuan Internal mencatat hasil inspeksi langsung Admin Logistik dan
          terintegrasi dalam rekap dokumen PDF kerusakan dengan label sumber{' '}
          <strong>Temuan Internal</strong>.
        </div>

        {filteredFindings.length === 0 ? (
          <EmptyState
            title="Belum ada Temuan Internal yang sesuai"
            description="Catat temuan kerusakan dari inspeksi Admin menggunakan tombol Catat Temuan Internal."
            icon={<FileWarning className="h-5 w-5" />}
          />
        ) : (
          <div className="space-y-3">
            {filteredFindings.map((f) => {
              const asset = getAssetById(f.asset_id);
              return (
                <div
                  key={f.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    navigate({ page: 'finding-detail', findingId: f.id })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate({ page: 'finding-detail', findingId: f.id });
                    }
                  }}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-card hover:border-brand-primary/50 hover:bg-slate-50/70 transition-colors duration-150"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                          {f.finding_number}
                        </span>
                        <span className="text-xs text-slate-400">
                          • {formatDateTimeId(f.created_at)}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {asset?.asset_name ?? '-'}
                      </h3>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {asset?.asset_code ?? '-'}
                      </p>
                    </div>
                    <SeverityBadge severity={f.severity} />
                  </div>

                  <p className="mt-2.5 text-sm text-slate-700">{f.description}</p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                    <span
                      className={`rounded-md px-2 py-0.5 font-medium border ${
                        f.action_type
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      Tindakan: {formatFindingActionLabel(f.action_type)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-primary">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Detail &amp; Pilih Tindakan →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title="Catat Temuan Internal Baru"
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="finding-asset-select"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Aset Terkait <span className="text-rose-600">*</span>
            </label>
            <select
              id="finding-asset-select"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            >
              {activeAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.asset_code} — {a.asset_name}
                </option>
              ))}
            </select>
            {fieldErrors.asset_id && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.asset_id}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tingkat Kerusakan <span className="text-rose-600">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SEVERITIES.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverity(sev)}
                  className={`min-h-[40px] rounded-lg border py-2 text-xs font-semibold transition-colors duration-150 ${
                    severity === sev
                      ? 'border-brand-primary bg-brand-tint text-brand-navy'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="finding-desc-input"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Deskripsi Temuan <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="finding-desc-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan hasil temuan inspeksi (min. 10 karakter)..."
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                fieldErrors.description
                  ? 'border-rose-400 bg-rose-50/30'
                  : 'border-slate-200 focus:border-brand-primary'
              }`}
            />
            {fieldErrors.description && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <PhotoUploader
            label="Foto Bukti Temuan"
            value={photoRef}
            onChange={setPhotoRef}
            error={fieldErrors.photo_ref}
            helperText="Wajib dilampirkan. Format JPEG, PNG, atau WebP, maksimal 5 MB."
          />

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
            >
              Simpan Temuan &amp; Pilih Tindakan
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
