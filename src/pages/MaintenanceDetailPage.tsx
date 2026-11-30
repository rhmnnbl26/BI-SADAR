import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Info, Save } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import {
  AssetStatusBadge,
  MaintenanceStatusBadge,
} from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { MaintenanceRawStatus } from '../types/domain';
import {
  computeMaintenanceDisplayStatus,
  formatAssetLocation,
  formatDateOnlyId,
  getTodayISODate,
} from '../utils/businessLogic';

export const MaintenanceDetailPage: React.FC<{ maintenanceId: string }> = ({
  maintenanceId,
}) => {
  const {
    maintenanceRecords,
    getAssetById,
    updateMaintenance,
    navigate,
  } = useApp();

  const record = maintenanceRecords.find((m) => m.id === maintenanceId);
  const asset = record ? getAssetById(record.asset_id) : undefined;

  const [status, setStatus] = useState<MaintenanceRawStatus>(
    record?.status ?? 'Terjadwal'
  );
  const [plannedDate, setPlannedDate] = useState(
    record?.planned_date ?? getTodayISODate()
  );
  const [workDescription, setWorkDescription] = useState(
    record?.work_description ?? ''
  );
  const [actualDate, setActualDate] = useState(
    record?.actual_date ?? getTodayISODate()
  );
  const [resultNote, setResultNote] = useState(record?.result_note ?? '');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  if (!record) {
    return (
      <AppShell title="Detail Maintenance">
        <EmptyState
          title="Record maintenance tidak ditemukan"
          description="Data maintenance tidak tersedia."
          action={
            <button
              type="button"
              onClick={() => navigate({ page: 'maintenance' })}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
            >
              Kembali ke Daftar Maintenance
            </button>
          }
        />
      </AppShell>
    );
  }

  const displayStatus = computeMaintenanceDisplayStatus(record);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const res = updateMaintenance(record.id, {
      status,
      planned_date: plannedDate,
      work_description: workDescription,
      actual_date: status === 'Selesai' ? actualDate : null,
      result_note: status === 'Selesai' ? resultNote : null,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Gagal memperbarui record maintenance.');
      setFieldErrors(res.fieldErrors ?? {});
    }
  };

  return (
    <AppShell
      title={`Detail Maintenance ${record.maintenance_number}`}
      subtitle={record.maintenance_type}
    >
      <div className="max-w-4xl space-y-6">
        <button
          type="button"
          onClick={() => navigate({ page: 'maintenance' })}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Maintenance
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold text-brand-primary tabular-nums">
                {record.maintenance_number}
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                {record.maintenance_type}
              </h2>
            </div>
            <MaintenanceStatusBadge status={displayStatus} />
          </div>

          {displayStatus === 'Terlambat' && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
            >
              Pekerjaan ini melewati tanggal rencana (
              {formatDateOnlyId(record.planned_date)}) dan belum diselesaikan.
            </div>
          )}

          {asset && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 text-xs">
                <p className="text-sm font-semibold text-slate-900">
                  {asset.asset_name}
                </p>
                <p className="font-mono text-slate-600 tabular-nums">{asset.asset_code}</p>
                <p className="text-slate-600">{formatAssetLocation(asset)}</p>
                <AssetStatusBadge status={asset.status_aset} />
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate({ page: 'asset-detail', assetId: asset.id })
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Perbarui Status Aset di Detail Aset
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 pt-2" noValidate>
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mnt-detail-planned"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Tanggal Rencana <span className="text-rose-600">*</span>
                </label>
                <input
                  id="mnt-detail-planned"
                  type="date"
                  value={plannedDate}
                  onChange={(e) => setPlannedDate(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-primary focus:outline-none"
                />
                {fieldErrors.planned_date && (
                  <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.planned_date}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mnt-detail-status"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Status Pekerjaan <span className="text-rose-600">*</span>
                </label>
                <select
                  id="mnt-detail-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as MaintenanceRawStatus)
                  }
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium focus:border-brand-primary focus:outline-none"
                >
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Dalam Proses">Dalam Proses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="mnt-detail-desc"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Keterangan Pekerjaan
              </label>
              <textarea
                id="mnt-detail-desc"
                rows={3}
                value={workDescription}
                onChange={(e) => setWorkDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            {status === 'Selesai' && (
              <div className="space-y-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                <div>
                  <label
                    htmlFor="mnt-detail-actual"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Tanggal Aktual Penyelesaian{' '}
                    <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="mnt-detail-actual"
                    type="date"
                    value={actualDate}
                    onChange={(e) => setActualDate(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm"
                  />
                  {fieldErrors.actual_date && (
                    <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.actual_date}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="mnt-detail-result"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Hasil Maintenance <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="mnt-detail-result"
                    rows={3}
                    value={resultNote}
                    onChange={(e) => setResultNote(e.target.value)}
                    placeholder="Catat hasil pekerjaan, komponen yang diganti, dan kondisi setelah selesai..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                  />
                  {fieldErrors.result_note && (
                    <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.result_note}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" aria-hidden="true" />
              <span>
                Setelah menyelesaikan pekerjaan maintenance, perbarui kondisi
                operasional aset melalui halaman Detail Aset bila diperlukan.
              </span>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-brand-primary px-5 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-150"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Simpan Pembaruan Maintenance
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
};
