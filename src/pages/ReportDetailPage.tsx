import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  MessageSquareText,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import {
  AssetStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
} from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { ReportStatus } from '../types/domain';
import {
  formatAssetLocation,
  formatDateTimeId,
  getAllowedNextReportStatuses,
} from '../utils/businessLogic';

export const ReportDetailPage: React.FC<{ reportId: string }> = ({
  reportId,
}) => {
  const {
    currentUser,
    reports,
    reportUpdates,
    getAssetById,
    getUserById,
    updateReportStatus,
    navigate,
  } = useApp();

  const report = reports.find((r) => r.id === reportId);
  const asset = report ? getAssetById(report.asset_id) : undefined;
  const reporter = report ? getUserById(report.reporter_id) : undefined;
  const isAdmin = currentUser?.role === 'admin';

  const allowedNext = useMemo(
    () => (report ? getAllowedNextReportStatuses(report.status) : []),
    [report]
  );

  const [nextStatus, setNextStatus] = useState<ReportStatus | ''>(
    allowedNext[0] ?? ''
  );
  const [adminNote, setAdminNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  const timeline = useMemo(
    () =>
      reportUpdates
        .filter((u) => u.report_id === reportId)
        .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    [reportUpdates, reportId]
  );

  if (!report) {
    return (
      <AppShell title="Detail Laporan Kerusakan">
        <EmptyState
          title="Laporan tidak ditemukan"
          description="Data laporan kerusakan tidak tersedia."
          action={
            <button
              type="button"
              onClick={() =>
                navigate(
                  isAdmin ? { page: 'reports' } : { page: 'my-reports' }
                )
              }
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
            >
              Kembali ke Daftar Laporan
            </button>
          }
        />
      </AppShell>
    );
  }

  if (!isAdmin && report.reporter_id !== currentUser?.id) {
    return (
      <AppShell title="Akses Ditolak">
        <EmptyState
          title="Laporan Milik Pegawai Lain"
          description="Anda hanya dapat melihat detail laporan yang dikirim melalui akun Anda sendiri."
          action={
            <button
              type="button"
              onClick={() => navigate({ page: 'my-reports' })}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
            >
              Buka Laporan Saya
            </button>
          }
        />
      </AppShell>
    );
  }

  const effectiveNextStatus = allowedNext.includes(nextStatus as ReportStatus)
    ? (nextStatus as ReportStatus)
    : allowedNext[0] ?? '';

  const submitStatusChange = () => {
    if (!effectiveNextStatus) return;
    setNoteError(null);

    if (!adminNote.trim()) {
      setNoteError(
        effectiveNextStatus === 'Ditolak'
          ? 'Alasan penolakan wajib diisi.'
          : 'Catatan tindak lanjut Admin wajib diisi.'
      );
      return;
    }

    if (effectiveNextStatus === 'Ditolak') {
      setConfirmRejectOpen(true);
      return;
    }

    const res = updateReportStatus(report.id, effectiveNextStatus, adminNote);
    if (!res.ok) {
      setNoteError(res.fieldErrors?.admin_note ?? res.error ?? 'Gagal memperbarui status.');
      return;
    }
    setAdminNote('');
    setNextStatus('');
  };

  const confirmReject = () => {
    setConfirmRejectOpen(false);
    const res = updateReportStatus(report.id, 'Ditolak', adminNote);
    if (!res.ok) {
      setNoteError(res.fieldErrors?.admin_note ?? res.error ?? 'Gagal menolak laporan.');
      return;
    }
    setAdminNote('');
    setNextStatus('');
  };

  return (
    <AppShell
      title={`Detail Laporan ${report.report_number}`}
      subtitle={`Dilaporkan pada ${formatDateTimeId(report.reported_at)}`}
    >
      <div className="space-y-6">
        <button
          type="button"
          onClick={() =>
            navigate(isAdmin ? { page: 'reports' } : { page: 'my-reports' })
          }
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isAdmin ? 'Kembali ke Daftar Laporan' : 'Kembali ke Laporan Saya'}
        </button>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Report Info & Evidence */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-brand-primary tabular-nums">
                    {report.report_number}
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    {asset?.asset_name ?? 'Aset Tidak Dikenal'}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <SeverityBadge severity={report.severity} />
                  <ReportStatusBadge status={report.status} />
                </div>
              </div>

              {asset && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="font-mono font-semibold text-brand-navy tabular-nums">
                      {asset.asset_code} • {asset.barcode_value}
                    </p>
                    <p className="text-slate-600">{formatAssetLocation(asset)}</p>
                    <AssetStatusBadge status={asset.status_aset} />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ page: 'asset-detail', assetId: asset.id })
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Buka Detail Aset
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs text-slate-600">
                <div>
                  <span className="font-medium text-slate-500">Pelapor:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {reporter?.display_name ?? '-'}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-slate-500">
                    Pembaruan Terakhir:
                  </span>{' '}
                  <span className="font-semibold text-slate-900">
                    {formatDateTimeId(report.updated_at)}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Keterangan Kerusakan
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                  {report.description}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Foto Bukti Kerusakan
                </p>
                <img
                  src={report.photo_ref}
                  alt="Foto bukti kerusakan"
                  className="max-h-72 w-full rounded-lg border border-slate-200 object-cover bg-slate-50"
                />
              </div>
            </div>

            {/* Chronological Timeline */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                <h3 className="text-base font-semibold text-slate-900">
                  Timeline Pembaruan &amp; Catatan
                </h3>
              </div>

              <ol className="relative space-y-5 border-l-2 border-slate-200 pl-5 ml-2">
                {timeline.map((item) => {
                  const actor = getUserById(item.updated_by);
                  return (
                    <li key={item.id} className="relative">
                      <span className="absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-brand-primary bg-white" />
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <ReportStatusBadge status={item.new_status} />
                          <span className="text-[11px] font-medium text-slate-500">
                            {formatDateTimeId(item.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-800 leading-relaxed">
                          {item.admin_note}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500">
                          Oleh: {actor?.display_name ?? 'Sistem'} (
                          {actor?.role === 'admin'
                            ? 'Admin Logistik'
                            : 'Pelapor'}
                          )
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Right: Admin Follow-Up or User Read-Only Info */}
          <div className="lg:col-span-5 space-y-5">
            {isAdmin ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquareText className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Tindak Lanjut Admin
                  </h3>
                </div>

                {allowedNext.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-slate-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      Laporan Berada pada Status Akhir ({report.status})
                    </div>
                    <p>
                      Status laporan ini telah mencapai tahap akhir dan tidak
                      dapat diubah kembali.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="next-status-select"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Ubah Status Laporan Menjadi{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="next-status-select"
                        value={effectiveNextStatus}
                        onChange={(e) => {
                          setNextStatus(e.target.value as ReportStatus);
                          setNoteError(null);
                        }}
                        className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-brand-primary focus:outline-none"
                      >
                        {allowedNext.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-note-textarea"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        {effectiveNextStatus === 'Ditolak'
                          ? 'Alasan Penolakan (Wajib)'
                          : 'Catatan Tindak Lanjut Admin (Wajib)'}{' '}
                        <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        id="admin-note-textarea"
                        rows={4}
                        value={adminNote}
                        onChange={(e) => {
                          setAdminNote(e.target.value);
                          setNoteError(null);
                        }}
                        aria-describedby={noteError ? 'admin-note-error' : undefined}
                        placeholder={
                          effectiveNextStatus === 'Ditolak'
                            ? 'Tuliskan alasan penolakan laporan agar pelapor memahami keputusannya...'
                            : 'Tuliskan catatan penanganan atau hasil penyelesaian...'
                        }
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                          noteError
                            ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                            : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
                        }`}
                      />
                      {noteError && (
                        <p id="admin-note-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                          {noteError}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={submitStatusChange}
                      className={`w-full min-h-[42px] rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-150 ${
                        effectiveNextStatus === 'Ditolak'
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : 'bg-brand-primary hover:bg-brand-primary-hover'
                      }`}
                    >
                      {effectiveNextStatus === 'Ditolak'
                        ? 'Tolak Laporan dengan Alasan'
                        : `Simpan Status: ${effectiveNextStatus}`}
                    </button>
                  </div>
                )}

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-start gap-2">
                  <Info className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" aria-hidden="true" />
                  <span>
                    Perubahan status laporan tidak otomatis mengubah status
                    aset. Bila kondisi fisik aset perlu diperbarui, gunakan tombol
                    Buka Detail Aset.
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-3">
                <h3 className="text-base font-semibold text-slate-900">
                  Informasi Tindak Lanjut
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Halaman ini menampilkan status terbaru dan seluruh catatan
                  kronologis dari Admin Logistik. Anda akan menerima notifikasi
                  setiap kali terdapat pembaruan status.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmRejectOpen}
        title="Konfirmasi Penolakan Laporan"
        description={`Apakah Anda yakin ingin menolak laporan ${report.report_number}? Status akan berubah menjadi Ditolak dan alasan penolakan akan dikirimkan ke notifikasi pelapor.`}
        confirmLabel="Ya, Tolak Laporan"
        variant="danger"
        onCancel={() => setConfirmRejectOpen(false)}
        onConfirm={confirmReject}
      />
    </AppShell>
  );
};
