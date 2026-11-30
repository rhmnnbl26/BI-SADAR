import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Box,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  FileWarning,
  Plus,
  QrCode,
  Search,
  Wrench,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import {
  MaintenanceStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
} from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import {
  computeMaintenanceDisplayStatus,
  formatDateOnlyId,
  formatDateTimeId,
} from '../utils/businessLogic';

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    assets,
    reports,
    findings,
    maintenanceRecords,
    notifications,
    getAssetById,
    getUserById,
    navigate,
    openNotificationTarget,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  const assetStats = useMemo(() => {
    const total = assets.length;
    const baik = assets.filter((a) => a.status_aset === 'Baik').length;
    const rusak = assets.filter((a) => a.status_aset === 'Rusak').length;
    const pemeliharaan = assets.filter(
      (a) => a.status_aset === 'Pemeliharaan'
    ).length;
    const nonaktif = assets.filter((a) => a.status_aset === 'Nonaktif').length;
    return { total, baik, rusak, pemeliharaan, nonaktif };
  }, [assets]);

  const activeAdminReports = useMemo(
    () =>
      reports
        .filter((r) => r.status === 'Baru' || r.status === 'Dalam Penanganan')
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [reports]
  );

  const activeMaintenance = useMemo(
    () =>
      maintenanceRecords
        .map((m) => ({ rec: m, display: computeMaintenanceDisplayStatus(m) }))
        .filter((item) => item.display !== 'Selesai')
        .sort((a, b) => a.rec.planned_date.localeCompare(b.rec.planned_date)),
    [maintenanceRecords]
  );

  const latestFindings = useMemo(
    () =>
      [...findings]
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 4),
    [findings]
  );

  const myUnreadNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.recipient_id === currentUser?.id && !n.is_read)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [notifications, currentUser]
  );

  const myReports = useMemo(
    () =>
      reports
        .filter((r) => r.reporter_id === currentUser?.id)
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [reports, currentUser]
  );

  const myReportCounts = useMemo(
    () => ({
      baru: myReports.filter((r) => r.status === 'Baru').length,
      proses: myReports.filter((r) => r.status === 'Dalam Penanganan').length,
      selesai: myReports.filter((r) => r.status === 'Selesai').length,
      ditolak: myReports.filter((r) => r.status === 'Ditolak').length,
    }),
    [myReports]
  );

  if (!currentUser) return null;

  if (!isAdmin) {
    return (
      <AppShell
        title="Dashboard Pegawai"
        subtitle={`${currentUser.display_name} • ${currentUser.unit}`}
      >
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate({ page: 'assets' })}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-card hover:border-brand-primary hover:bg-slate-50/70 transition-colors duration-150"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand-primary border border-blue-200">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Cari &amp; Lihat Daftar Aset
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Telusuri nama aset, nomor inventaris, lokasi, atau status
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'scan-qr' })}
              className="flex items-center justify-between rounded-xl border border-brand-navy bg-brand-navy p-5 text-left text-white shadow-card hover:bg-brand-navy-dark transition-colors duration-150"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    Scan QR Code Aset
                  </p>
                  <p className="mt-0.5 text-xs text-blue-100">
                    Buka detail aset dan buat laporan kerusakan dari label QR
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-blue-200" aria-hidden="true" />
            </button>
          </div>

          {/* Laporan Saya Summary */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Ringkasan Laporan Saya
              </h2>
              <button
                type="button"
                onClick={() => navigate({ page: 'my-reports' })}
                className="text-xs font-semibold text-brand-primary hover:text-brand-navy transition-colors duration-150"
              >
                Lihat Semua Laporan Saya →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                <p className="text-xs font-medium text-slate-500">Baru</p>
                <p className="mt-1 text-2xl font-bold text-brand-primary tabular-nums">
                  {myReportCounts.baru}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                <p className="text-xs font-medium text-slate-500">
                  Dalam Penanganan
                </p>
                <p className="mt-1 text-2xl font-bold text-amber-600 tabular-nums">
                  {myReportCounts.proses}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                <p className="text-xs font-medium text-slate-500">Selesai</p>
                <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {myReportCounts.selesai}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
                <p className="text-xs font-medium text-slate-500">Ditolak</p>
                <p className="mt-1 text-2xl font-bold text-rose-600 tabular-nums">
                  {myReportCounts.ditolak}
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Pembaruan Laporan Terbaru */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Pembaruan Laporan Saya Terbaru
                </h3>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'my-reports' })}
                  className="text-xs font-semibold text-brand-primary hover:underline"
                >
                  Semua
                </button>
              </div>
              {myReports.length === 0 ? (
                <EmptyState
                  title="Belum ada laporan"
                  description="Cari aset atau scan QR untuk melaporkan kerusakan aset."
                />
              ) : (
                <div className="space-y-2.5">
                  {myReports.slice(0, 4).map((r) => {
                    const asset = getAssetById(r.asset_id);
                    return (
                      <div
                        key={r.id}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          navigate({ page: 'report-detail', reportId: r.id })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate({ page: 'report-detail', reportId: r.id });
                          }
                        }}
                        className="cursor-pointer rounded-lg border border-slate-200 p-3.5 hover:border-brand-primary/50 hover:bg-slate-50 transition-colors duration-150"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                            {r.report_number}
                          </span>
                          <ReportStatusBadge status={r.status} />
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {asset?.asset_name ?? '-'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Diperbarui: {formatDateTimeId(r.updated_at)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notifikasi Belum Dibaca */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  Notifikasi Belum Dibaca
                </h3>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'notifications' })}
                  className="text-xs font-semibold text-brand-primary hover:underline"
                >
                  Buka Semua
                </button>
              </div>
              {myUnreadNotifications.length === 0 ? (
                <EmptyState
                  title="Tidak ada notifikasi baru"
                  description="Seluruh pembaruan laporan Anda sudah dibaca."
                  icon={<Bell className="h-5 w-5" />}
                />
              ) : (
                <div className="space-y-2.5">
                  {myUnreadNotifications.slice(0, 4).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => openNotificationTarget(n)}
                      className="w-full rounded-lg border border-blue-200 bg-brand-tint/60 p-3 text-left hover:bg-brand-tint transition-colors duration-150"
                    >
                      <p className="text-xs font-semibold text-brand-navy">
                        {n.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                        {n.message}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Dashboard Admin Logistik"
      subtitle="Ringkasan inventaris aset, laporan kerusakan, pemeliharaan, dan operasional harian"
    >
      <div className="space-y-6">
        {/* KPI Grid */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Aset
              </span>
              <Box className="h-4 w-4 text-brand-navy" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {assetStats.total}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Seluruh status tercatat
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Aset Baik
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
              {assetStats.baik}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Siap operasional
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Aset Rusak
              </span>
              <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">
              {assetStats.rusak}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Perlu perbaikan
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Pemeliharaan
              </span>
              <Wrench className="h-4 w-4 text-amber-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-700 tabular-nums">
              {assetStats.pemeliharaan}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Sedang dalam perawatan
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Nonaktif
              </span>
              <Box className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-600 tabular-nums">
              {assetStats.nonaktif}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Diarsipkan / non-operasional
            </p>
          </div>
        </section>

        {/* Admin Quick Shortcuts */}
        <section className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate({ page: 'asset-form' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-primary-hover transition-colors duration-150"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Aset
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'reports' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors duration-150"
          >
            <ClipboardList className="h-4 w-4 text-brand-primary" aria-hidden="true" />
            Laporan Kerusakan ({activeAdminReports.length} aktif)
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'findings' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors duration-150"
          >
            <FileWarning className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Temuan Internal
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'maintenance' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors duration-150"
          >
            <Wrench className="h-4 w-4 text-brand-primary" aria-hidden="true" />
            Maintenance ({activeMaintenance.length} aktif)
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'export-pdf' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-dark transition-colors duration-150"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Ekspor PDF
          </button>
        </section>

        {/* Operational Widgets */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Reports needing action */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Laporan Membutuhkan Tindak Lanjut
              </h3>
              <button
                type="button"
                onClick={() => navigate({ page: 'reports' })}
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Lihat Semua →
              </button>
            </div>
            {activeAdminReports.length === 0 ? (
              <EmptyState
                title="Tidak ada laporan terbuka"
                description="Seluruh laporan kerusakan pengguna sudah selesai atau ditolak."
              />
            ) : (
              <div className="space-y-2.5">
                {activeAdminReports.slice(0, 4).map((r) => {
                  const asset = getAssetById(r.asset_id);
                  const reporter = getUserById(r.reporter_id);
                  return (
                    <div
                      key={r.id}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        navigate({ page: 'report-detail', reportId: r.id })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate({ page: 'report-detail', reportId: r.id });
                        }
                      }}
                      className="cursor-pointer rounded-lg border border-slate-200 p-3.5 hover:border-brand-primary/50 hover:bg-slate-50 transition-colors duration-150"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                          {r.report_number}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <SeverityBadge severity={r.severity} />
                          <ReportStatusBadge status={r.status} />
                        </div>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {asset?.asset_name ?? '-'}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Pelapor: {reporter?.display_name ?? '-'} •{' '}
                        {formatDateTimeId(r.reported_at)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Maintenance Active / Overdue */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Maintenance Terjadwal, Proses &amp; Terlambat
              </h3>
              <button
                type="button"
                onClick={() => navigate({ page: 'maintenance' })}
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Kelola →
              </button>
            </div>
            {activeMaintenance.length === 0 ? (
              <EmptyState
                title="Tidak ada jadwal maintenance aktif"
                description="Semua jadwal maintenance telah selesai."
              />
            ) : (
              <div className="space-y-2.5">
                {activeMaintenance.slice(0, 4).map(({ rec, display }) => {
                  const asset = getAssetById(rec.asset_id);
                  return (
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
                      className="cursor-pointer rounded-lg border border-slate-200 p-3.5 hover:border-brand-primary/50 hover:bg-slate-50 transition-colors duration-150"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                          {rec.maintenance_number}
                        </span>
                        <MaintenanceStatusBadge status={display} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {asset?.asset_name ?? '-'}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {rec.maintenance_type} • Rencana:{' '}
                        {formatDateOnlyId(rec.planned_date)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Latest Internal Findings */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Temuan Internal Terbaru
              </h3>
              <button
                type="button"
                onClick={() => navigate({ page: 'findings' })}
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Lihat Semua →
              </button>
            </div>
            <div className="space-y-2.5">
              {latestFindings.map((f) => {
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
                    className="cursor-pointer rounded-lg border border-slate-200 p-3.5 hover:border-amber-300 hover:bg-amber-50/40 transition-colors duration-150"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                        {f.finding_number}
                      </span>
                      <SeverityBadge severity={f.severity} />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {asset?.asset_name ?? '-'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                      {f.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Latest Admin Notifications */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Notifikasi Terbaru ({myUnreadNotifications.length} belum dibaca)
              </h3>
              <button
                type="button"
                onClick={() => navigate({ page: 'notifications' })}
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Buka Semua →
              </button>
            </div>
            {myUnreadNotifications.length === 0 ? (
              <EmptyState
                title="Semua notifikasi sudah dibaca"
                description="Tidak ada notifikasi baru yang belum dibaca."
                icon={<Bell className="h-5 w-5" />}
              />
            ) : (
              <div className="space-y-2.5">
                {myUnreadNotifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openNotificationTarget(n)}
                    className="w-full rounded-lg border border-blue-200 bg-brand-tint/60 p-3 text-left hover:bg-brand-tint transition-colors duration-150"
                  >
                    <p className="text-xs font-semibold text-brand-navy">
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                      {n.message}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
