import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Calendar,
  FileWarning,
  MapPin,
  Pencil,
  QrCode,
  Wrench,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import {
  AssetStatusBadge,
  MaintenanceStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
} from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { AssetStatus } from '../types/domain';
import {
  ASSET_STATUS_OPTIONS,
  computeMaintenanceDisplayStatus,
  formatAssetLocation,
  formatDateOnlyId,
  formatDateTimeId,
} from '../utils/businessLogic';

export const AssetDetailPage: React.FC<{ assetId: string }> = ({ assetId }) => {
  const {
    currentUser,
    getAssetById,
    getUserById,
    maintenanceRecords,
    reports,
    findings,
    navigate,
    deactivateAsset,
    updateAssetStatusOnly,
  } = useApp();

  const asset = getAssetById(assetId);
  const isAdmin = currentUser?.role === 'admin';

  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [manualStatus, setManualStatus] = useState<AssetStatus>(
    asset?.status_aset ?? 'Baik'
  );

  const relatedMaintenance = useMemo(
    () =>
      maintenanceRecords
        .filter((m) => m.asset_id === assetId)
        .sort((a, b) => b.planned_date.localeCompare(a.planned_date)),
    [maintenanceRecords, assetId]
  );

  const visibleReports = useMemo(() => {
    const assetReports = reports.filter((r) => r.asset_id === assetId);
    if (isAdmin) return assetReports;
    return assetReports.filter((r) => r.reporter_id === currentUser?.id);
  }, [reports, assetId, isAdmin, currentUser]);

  const visibleFindings = useMemo(() => {
    if (!isAdmin) return [];
    return findings.filter((f) => f.asset_id === assetId);
  }, [findings, assetId, isAdmin]);

  if (!asset) {
    return (
      <AppShell title="Detail Aset">
        <EmptyState
          title="Aset tidak ditemukan"
          description="ID aset tidak tersedia dalam sistem."
          action={
            <button
              type="button"
              onClick={() => navigate({ page: 'assets' })}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
            >
              Kembali ke Daftar Aset
            </button>
          }
        />
      </AppShell>
    );
  }

  const isNonaktif = asset.status_aset === 'Nonaktif';

  return (
    <AppShell
      title="Detail Aset"
      subtitle={`${asset.asset_code} • ${asset.asset_name}`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'assets' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Daftar Aset
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!isAdmin && !isNonaktif && (
              <button
                type="button"
                onClick={() =>
                  navigate({ page: 'report-create', assetId: asset.id })
                }
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition-colors duration-150"
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                Lapor Kerusakan
              </button>
            )}

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    navigate({ page: 'asset-form', assetId: asset.id })
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors duration-150"
                >
                  <Pencil className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Edit Aset
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'findings' })}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors duration-150"
                >
                  <FileWarning className="h-4 w-4" aria-hidden="true" />
                  Catat Temuan Internal
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'maintenance' })}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-150"
                >
                  <Wrench className="h-4 w-4" aria-hidden="true" />
                  Kelola Maintenance
                </button>
                {!isNonaktif && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeactivate(true)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors duration-150"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                    Nonaktifkan Aset
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {isNonaktif && (
          <div className="rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-700 flex items-start gap-2.5">
            <Archive className="h-5 w-5 shrink-0 text-slate-500 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-800">
                Aset Berstatus Nonaktif
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Aset ini disembunyikan dari daftar aktif default, namun histori
                dan detailnya tetap tersimpan untuk keperluan audit.
              </p>
            </div>
          </div>
        )}

        {/* Main Detail Card */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 shadow-card space-y-4">
            <img
              src={asset.photo_ref}
              alt={asset.asset_name}
              className="w-full h-64 rounded-lg border border-slate-200 object-cover bg-slate-50"
            />
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <QrCode className="h-5 w-5 shrink-0 text-brand-navy" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Identitas QR Code
                  </p>
                  <p className="truncate font-mono text-sm font-semibold text-brand-navy">
                    {asset.barcode_value}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'scan-qr' })}
                className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Pemindai QR
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-brand-primary">
                  {asset.asset_code}
                </span>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {asset.asset_name}
                </h2>
              </div>
              <AssetStatusBadge status={asset.status_aset} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Jenis Lokasi
                </p>
                <p className="mt-0.5 font-semibold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  {asset.location_type}
                </p>
              </div>
              {asset.location_type === 'Gedung Kantor' && (
                <div>
                  <p className="text-xs font-medium text-slate-500">Lantai</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {asset.floor_name ?? '-'}
                  </p>
                </div>
              )}
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-slate-500">
                  Nama Ruangan
                </p>
                <p className="mt-0.5 font-semibold text-slate-800">
                  {asset.room_name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatAssetLocation(asset)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Keterangan Aset
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {asset.description || 'Tidak ada keterangan tambahan.'}
              </p>
            </div>

            {isAdmin && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-900">
                  Pembaruan Status Aset Manual
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Perbarui status operasional aset secara eksplisit setelah
                  pemeriksaan atau perbaikan selesai.
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <select
                    aria-label="Status aset baru"
                    value={manualStatus}
                    onChange={(e) =>
                      setManualStatus(e.target.value as AssetStatus)
                    }
                    className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-brand-primary focus:outline-none"
                  >
                    {ASSET_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => updateAssetStatusOnly(asset.id, manualStatus)}
                    className="min-h-[40px] rounded-lg bg-brand-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-dark transition-colors duration-150"
                  >
                    Simpan Status Aset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Riwayat Maintenance */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Riwayat &amp; Jadwal Maintenance
              </h3>
              <p className="text-xs text-slate-500">
                Data jadwal dan riwayat pemeliharaan yang terhubung ke aset ini.
              </p>
            </div>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums">
              {relatedMaintenance.length} Record
            </span>
          </div>

          {relatedMaintenance.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat maintenance"
              description="Aset ini belum memiliki jadwal atau riwayat pekerjaan maintenance."
            />
          ) : (
            <div className="space-y-3">
              {relatedMaintenance.map((m) => {
                const displayStatus = computeMaintenanceDisplayStatus(m);
                return (
                  <div
                    key={m.id}
                    onClick={() =>
                      isAdmin
                        ? navigate({
                            page: 'maintenance-detail',
                            maintenanceId: m.id,
                          })
                        : undefined
                    }
                    className={`rounded-lg border border-slate-200 p-4 transition-colors duration-150 ${
                      isAdmin ? 'cursor-pointer hover:border-brand-primary/50 hover:bg-slate-50' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                          {m.maintenance_number}
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {m.maintenance_type}
                        </span>
                      </div>
                      <MaintenanceStatusBadge status={displayStatus} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {m.work_description}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Rencana: {formatDateOnlyId(m.planned_date)}
                      </span>
                      {m.actual_date && (
                        <span>
                          Aktual: {formatDateOnlyId(m.actual_date)}
                        </span>
                      )}
                    </div>
                    {m.result_note && (
                      <p className="mt-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                        <span className="font-semibold">Hasil:</span> {m.result_note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Riwayat Laporan Kerusakan */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {isAdmin
                ? 'Riwayat Laporan Kerusakan & Temuan Internal'
                : 'Riwayat Laporan Saya pada Aset Ini'}
            </h3>
            <p className="text-xs text-slate-500">
              {isAdmin
                ? 'Menampilkan seluruh laporan pengguna dan temuan internal terkait aset ini.'
                : 'Menampilkan laporan kerusakan yang Anda kirimkan untuk aset ini.'}
            </p>
          </div>

          {visibleReports.length === 0 && visibleFindings.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat laporan"
              description={
                isAdmin
                  ? 'Belum ada laporan pengguna atau temuan internal untuk aset ini.'
                  : 'Anda belum pernah mengirim laporan kerusakan untuk aset ini.'
              }
            />
          ) : (
            <div className="space-y-3">
              {visibleReports.map((r) => (
                <div
                  key={r.id}
                  onClick={() =>
                    navigate({ page: 'report-detail', reportId: r.id })
                  }
                  className="cursor-pointer rounded-lg border border-slate-200 p-4 hover:border-brand-primary/50 hover:bg-slate-50 transition-colors duration-150"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-brand-navy">
                        Laporan Pengguna
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        {r.report_number}
                      </span>
                      <span className="text-xs text-slate-500">
                        • Pelapor: {getUserById(r.reporter_id)?.display_name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <SeverityBadge severity={r.severity} />
                      <ReportStatusBadge status={r.status} />
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{r.description}</p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Dilaporkan pada {formatDateTimeId(r.reported_at)}
                  </p>
                </div>
              ))}

              {visibleFindings.map((f) => (
                <div
                  key={f.id}
                  onClick={() =>
                    navigate({ page: 'finding-detail', findingId: f.id })
                  }
                  className="cursor-pointer rounded-lg border border-amber-200 bg-amber-50/30 p-4 hover:bg-amber-50/70 transition-colors duration-150"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                        Temuan Internal
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        {f.finding_number}
                      </span>
                    </div>
                    <SeverityBadge severity={f.severity} />
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{f.description}</p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Dicatat pada {formatDateTimeId(f.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmDeactivate}
        title="Konfirmasi Penonaktifan Aset"
        description={`Aset "${asset.asset_name}" (${asset.asset_code}) akan diubah menjadi berstatus Nonaktif. Data historis laporan dan maintenance tetap dipertahankan.`}
        confirmLabel="Ya, Nonaktifkan Aset"
        variant="danger"
        onCancel={() => setConfirmDeactivate(false)}
        onConfirm={() => {
          deactivateAsset(asset.id);
          setConfirmDeactivate(false);
          setManualStatus('Nonaktif');
        }}
      />
    </AppShell>
  );
};
