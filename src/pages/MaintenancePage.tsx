import React, { useMemo, useState } from 'react';
import { Calendar, Eye, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { MaintenanceStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import {
  MaintenanceDisplayStatus,
  MaintenanceRawStatus,
} from '../types/domain';
import {
  computeMaintenanceDisplayStatus,
  formatDateOnlyId,
  getTodayISODate,
  MAINTENANCE_TYPE_SUGGESTIONS,
} from '../utils/businessLogic';

export const MaintenancePage: React.FC = () => {
  const {
    assets,
    maintenanceRecords,
    getAssetById,
    createMaintenance,
    navigate,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | MaintenanceDisplayStatus
  >('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const [assetId, setAssetId] = useState(
    assets.find((a) => a.status_aset !== 'Nonaktif')?.id ?? ''
  );
  const [maintenanceType, setMaintenanceType] = useState(
    MAINTENANCE_TYPE_SUGGESTIONS[0]
  );
  const [plannedDate, setPlannedDate] = useState(getTodayISODate());
  const [workDescription, setWorkDescription] = useState('');
  const [status, setStatus] = useState<MaintenanceRawStatus>('Terjadwal');
  const [actualDate, setActualDate] = useState(getTodayISODate());
  const [resultNote, setResultNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const enrichedRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return maintenanceRecords
      .map((rec) => ({
        rec,
        displayStatus: computeMaintenanceDisplayStatus(rec),
        asset: getAssetById(rec.asset_id),
      }))
      .filter(({ rec, displayStatus, asset }) => {
        if (statusFilter !== 'ALL' && displayStatus !== statusFilter) {
          return false;
        }
        if (q) {
          const hay = [
            rec.maintenance_number,
            rec.maintenance_type,
            asset?.asset_name ?? '',
            asset?.asset_code ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.rec.planned_date.localeCompare(a.rec.planned_date));
  }, [maintenanceRecords, statusFilter, search, getAssetById]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const res = createMaintenance({
      asset_id: assetId,
      maintenance_type: maintenanceType,
      planned_date: plannedDate,
      work_description: workDescription,
      status,
      actual_date: status === 'Selesai' ? actualDate : null,
      result_note: status === 'Selesai' ? resultNote : null,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Gagal membuat jadwal maintenance.');
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    setModalOpen(false);
    setWorkDescription('');
    setResultNote('');
    setStatus('Terjadwal');
    if (res.data) {
      navigate({ page: 'maintenance-detail', maintenanceId: res.data.id });
    }
  };

  return (
    <AppShell
      title="Jadwal & Riwayat Maintenance"
      subtitle="Kelola jadwal pemeliharaan, pantau keterlambatan, dan catat hasil pekerjaan"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari jadwal maintenance"
              placeholder="Cari nomor maintenance, jenis pekerjaan, atau aset..."
              className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-sm focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <select
            aria-label="Filter status maintenance"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as 'ALL' | MaintenanceDisplayStatus
              )
            }
            className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-brand-primary focus:outline-none"
          >
            <option value="ALL">Semua Status Pekerjaan</option>
            <option value="Terjadwal">Terjadwal</option>
            <option value="Dalam Proses">Dalam Proses</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Selesai">Selesai</option>
          </select>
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
            Buat Jadwal Maintenance
          </button>
        </div>

        {enrichedRecords.length === 0 ? (
          <EmptyState
            title="Tidak ada record maintenance"
            description="Ubah filter atau buat jadwal maintenance baru untuk aset."
          />
        ) : (
          <>
            <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-4 py-3.5">Nomor</th>
                      <th className="px-4 py-3.5">Aset Terkait</th>
                      <th className="px-4 py-3.5">Jenis Pekerjaan</th>
                      <th className="px-4 py-3.5">Tanggal Rencana</th>
                      <th className="px-4 py-3.5">Tanggal Aktual</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enrichedRecords.map(({ rec, displayStatus, asset }) => (
                      <tr
                        key={rec.id}
                        onClick={() =>
                          navigate({
                            page: 'maintenance-detail',
                            maintenanceId: rec.id,
                          })
                        }
                        className="cursor-pointer hover:bg-slate-50/80 transition-colors duration-150"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy tabular-nums">
                          {rec.maintenance_number}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {asset?.asset_name ?? '-'}
                          </p>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            {asset?.asset_code ?? '-'}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-700">
                          {rec.maintenance_type}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700 tabular-nums">
                          {formatDateOnlyId(rec.planned_date)}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                          {formatDateOnlyId(rec.actual_date)}
                        </td>
                        <td className="px-4 py-3">
                          <MaintenanceStatusBadge status={displayStatus} />
                        </td>
                        <td
                          className="px-4 py-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              navigate({
                                page: 'maintenance-detail',
                                maintenanceId: rec.id,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Kelola
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:hidden">
              {enrichedRecords.map(({ rec, displayStatus, asset }) => (
                <div
                  key={rec.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    navigate({
                      page: 'maintenance-detail',
                      maintenanceId: rec.id,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate({
                        page: 'maintenance-detail',
                        maintenanceId: rec.id,
                      });
                    }
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-card space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                      {rec.maintenance_number}
                    </span>
                    <MaintenanceStatusBadge status={displayStatus} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {asset?.asset_name ?? '-'}
                  </p>
                  <p className="text-xs font-medium text-slate-600">
                    {rec.maintenance_type}
                  </p>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      Rencana: {formatDateOnlyId(rec.planned_date)}
                    </span>
                    <span className="font-semibold text-brand-primary">Detail →</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Modal
        open={modalOpen}
        title="Buat Jadwal Maintenance Baru"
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
              htmlFor="mnt-asset-select"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Aset Terkait <span className="text-rose-600">*</span>
            </label>
            <select
              id="mnt-asset-select"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.asset_code} — {a.asset_name} ({a.status_aset})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mnt-type-input"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Jenis Pekerjaan <span className="text-rose-600">*</span>
            </label>
            <input
              id="mnt-type-input"
              type="text"
              value={maintenanceType}
              onChange={(e) => setMaintenanceType(e.target.value)}
              placeholder="Contoh: Pemeliharaan Preventif"
              className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {MAINTENANCE_TYPE_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setMaintenanceType(s)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-brand-tint hover:text-brand-navy"
                >
                  {s}
                </button>
              ))}
            </div>
            {fieldErrors.maintenance_type && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.maintenance_type}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mnt-planned-input"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Tanggal Rencana <span className="text-rose-600">*</span>
              </label>
              <input
                id="mnt-planned-input"
                type="date"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Jadwal dalam 7 hari ke depan memicu pengingat notifikasi.
              </p>
              {fieldErrors.planned_date && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.planned_date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="mnt-status-select"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Status Pekerjaan
              </label>
              <select
                id="mnt-status-select"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as MaintenanceRawStatus)
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="Terjadwal">Terjadwal</option>
                <option value="Dalam Proses">Dalam Proses</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="mnt-work-desc"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Keterangan Pekerjaan
            </label>
            <textarea
              id="mnt-work-desc"
              rows={3}
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              placeholder="Uraian pekerjaan yang akan atau sedang dilakukan..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          {status === 'Selesai' && (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tanggal Aktual <span className="text-rose-600">*</span>
                </label>
                <input
                  type="date"
                  value={actualDate}
                  onChange={(e) => setActualDate(e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                {fieldErrors.actual_date && (
                  <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.actual_date}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Hasil Maintenance <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={resultNote}
                  onChange={(e) => setResultNote(e.target.value)}
                  placeholder="Catat hasil akhir pemeriksaan atau perbaikan..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                {fieldErrors.result_note && (
                  <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.result_note}
                  </p>
                )}
              </div>
            </div>
          )}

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
              Simpan Jadwal Maintenance
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
