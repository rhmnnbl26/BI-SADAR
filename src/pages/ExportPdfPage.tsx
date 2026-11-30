import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, Printer } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import {
  AssetStatus,
  DamageSeverity,
  LocationType,
  MaintenanceDisplayStatus,
  PdfDocumentType,
} from '../types/domain';
import {
  ASSET_STATUS_OPTIONS,
  buildUnifiedDamageExportRows,
  computeMaintenanceDisplayStatus,
  formatAssetLocation,
  formatDateOnlyId,
  formatDateTimeId,
  getTodayISODate,
  LOCATION_TYPE_OPTIONS,
} from '../utils/businessLogic';

export const ExportPdfPage: React.FC = () => {
  const {
    currentUser,
    assets,
    reports,
    findings,
    maintenanceRecords,
    getAssetById,
    getUserById,
    addToast,
  } = useApp();

  const [docType, setDocType] = useState<PdfDocumentType>('assets');
  const [showPreview, setShowPreview] = useState(true);

  const [assetLocFilter, setAssetLocFilter] = useState<'ALL' | LocationType>(
    'ALL'
  );
  const [assetStatusFilter, setAssetStatusFilter] = useState<
    'ALL' | AssetStatus
  >('ALL');

  const [damageSourceFilter, setDamageSourceFilter] = useState<
    'ALL' | 'Laporan Pengguna' | 'Temuan Internal'
  >('ALL');
  const [damageSeverityFilter, setDamageSeverityFilter] = useState<
    'ALL' | DamageSeverity
  >('ALL');
  const [damageDateFrom, setDamageDateFrom] = useState('');
  const [damageDateTo, setDamageDateTo] = useState('');

  const [mntStatusFilter, setMntStatusFilter] = useState<
    'ALL' | MaintenanceDisplayStatus
  >('ALL');
  const [mntDateFrom, setMntDateFrom] = useState('');
  const [mntDateTo, setMntDateTo] = useState('');

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (assetLocFilter !== 'ALL' && a.location_type !== assetLocFilter)
        return false;
      if (assetStatusFilter !== 'ALL' && a.status_aset !== assetStatusFilter)
        return false;
      return true;
    });
  }, [assets, assetLocFilter, assetStatusFilter]);

  const filteredDamages = useMemo(() => {
    const unified = buildUnifiedDamageExportRows({
      reports,
      findings,
      assets,
      getUserName: (uid) => getUserById(uid)?.display_name ?? '-',
    });

    return unified.filter((row) => {
      if (
        damageSourceFilter !== 'ALL' &&
        row.sourceLabel !== damageSourceFilter
      )
        return false;
      if (
        damageSeverityFilter !== 'ALL' &&
        row.severity !== damageSeverityFilter
      )
        return false;
      const d = row.dateIso.slice(0, 10);
      if (damageDateFrom && d < damageDateFrom) return false;
      if (damageDateTo && d > damageDateTo) return false;
      return true;
    });
  }, [
    reports,
    findings,
    assets,
    getUserById,
    damageSourceFilter,
    damageSeverityFilter,
    damageDateFrom,
    damageDateTo,
  ]);

  const filteredMaintenance = useMemo(() => {
    return maintenanceRecords
      .map((m) => ({
        rec: m,
        displayStatus: computeMaintenanceDisplayStatus(m),
        asset: getAssetById(m.asset_id),
      }))
      .filter(({ rec, displayStatus }) => {
        if (mntStatusFilter !== 'ALL' && displayStatus !== mntStatusFilter)
          return false;
        if (mntDateFrom && rec.planned_date < mntDateFrom) return false;
        if (mntDateTo && rec.planned_date > mntDateTo) return false;
        return true;
      })
      .sort((a, b) => b.rec.planned_date.localeCompare(a.rec.planned_date));
  }, [
    maintenanceRecords,
    mntStatusFilter,
    mntDateFrom,
    mntDateTo,
    getAssetById,
  ]);

  const activeCount =
    docType === 'assets'
      ? filteredAssets.length
      : docType === 'damages'
      ? filteredDamages.length
      : filteredMaintenance.length;

  const documentTitle =
    docType === 'assets'
      ? 'Rekapitulasi Data Aset'
      : docType === 'damages'
      ? 'Rekapitulasi Laporan Kerusakan & Temuan Internal'
      : 'Rekapitulasi Jadwal dan Riwayat Maintenance';

  const filterSummaryText =
    docType === 'assets'
      ? `Lokasi: ${assetLocFilter === 'ALL' ? 'Semua' : assetLocFilter} • Status Aset: ${assetStatusFilter === 'ALL' ? 'Semua (Termasuk Nonaktif)' : assetStatusFilter}`
      : docType === 'damages'
      ? `Sumber: ${damageSourceFilter === 'ALL' ? 'Semua (Laporan + Temuan)' : damageSourceFilter} • Tingkat: ${damageSeverityFilter === 'ALL' ? 'Semua' : damageSeverityFilter} • Periode: ${damageDateFrom || 'Awal'} s.d. ${damageDateTo || 'Sekarang'}`
      : `Status Maintenance: ${mntStatusFilter === 'ALL' ? 'Semua' : mntStatusFilter} • Periode Rencana: ${mntDateFrom || 'Awal'} s.d. ${mntDateTo || 'Sekarang'}`;

  const handlePrintPdf = () => {
    setShowPreview(true);
    addToast({
      variant: 'info',
      title: 'Menyiapkan Dokumen PDF',
      message:
        'Pilih "Save as PDF" pada jendela cetak untuk menyimpan dokumen.',
    });
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <AppShell
      title="Ekspor Dokumen PDF"
      subtitle="Pilih jenis rekapitulasi, terapkan filter data, tinjau dokumen, dan unduh sebagai PDF"
    >
      <div className="space-y-6">
        {/* Controls (hidden on print) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-5 no-print">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Pilih Jenis Dokumen PDF
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                {
                  id: 'assets' as PdfDocumentType,
                  title: 'Data Aset',
                  desc: 'Daftar aset, lokasi, status, dan kode inventaris',
                },
                {
                  id: 'damages' as PdfDocumentType,
                  title: 'Laporan Kerusakan',
                  desc: 'Mencakup Laporan Pengguna & Temuan Internal',
                },
                {
                  id: 'maintenance' as PdfDocumentType,
                  title: 'Maintenance',
                  desc: 'Jadwal, status/terlambat, aktual, dan hasil',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDocType(opt.id)}
                  className={`rounded-lg border p-3.5 text-left transition-colors duration-150 ${
                    docType === opt.id
                      ? 'border-brand-primary bg-brand-tint ring-2 ring-brand-primary/15'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <FileText className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                    {opt.title}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Filters per Doc Type */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              2. Terapkan Filter Data Ekspor
            </label>

            {docType === 'assets' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Jenis Lokasi
                  </label>
                  <select
                    value={assetLocFilter}
                    onChange={(e) =>
                      setAssetLocFilter(e.target.value as 'ALL' | LocationType)
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">Semua Lokasi</option>
                    {LOCATION_TYPE_OPTIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Status Aset
                  </label>
                  <select
                    value={assetStatusFilter}
                    onChange={(e) =>
                      setAssetStatusFilter(
                        e.target.value as 'ALL' | AssetStatus
                      )
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">Semua Status (Termasuk Nonaktif)</option>
                    {ASSET_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {docType === 'damages' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Sumber Pencatatan
                  </label>
                  <select
                    value={damageSourceFilter}
                    onChange={(e) =>
                      setDamageSourceFilter(
                        e.target.value as
                          | 'ALL'
                          | 'Laporan Pengguna'
                          | 'Temuan Internal'
                      )
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">
                      Semua (Laporan Pengguna + Temuan Internal)
                    </option>
                    <option value="Laporan Pengguna">Laporan Pengguna</option>
                    <option value="Temuan Internal">Temuan Internal</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Tingkat Kerusakan
                  </label>
                  <select
                    value={damageSeverityFilter}
                    onChange={(e) =>
                      setDamageSeverityFilter(
                        e.target.value as 'ALL' | DamageSeverity
                      )
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">Semua Tingkat</option>
                    <option value="Ringan">Ringan</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Berat">Berat</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Dari Tanggal
                  </label>
                  <input
                    type="date"
                    value={damageDateFrom}
                    onChange={(e) => setDamageDateFrom(e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Sampai Tanggal
                  </label>
                  <input
                    type="date"
                    value={damageDateTo}
                    onChange={(e) => setDamageDateTo(e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            {docType === 'maintenance' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Status Pekerjaan
                  </label>
                  <select
                    value={mntStatusFilter}
                    onChange={(e) =>
                      setMntStatusFilter(
                        e.target.value as 'ALL' | MaintenanceDisplayStatus
                      )
                    }
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="Terjadwal">Terjadwal</option>
                    <option value="Dalam Proses">Dalam Proses</option>
                    <option value="Terlambat">Terlambat</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Rencana Dari Tanggal
                  </label>
                  <input
                    type="date"
                    value={mntDateFrom}
                    onChange={(e) => setMntDateFrom(e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Rencana Sampai Tanggal
                  </label>
                  <input
                    type="date"
                    value={mntDateTo}
                    onChange={(e) => setMntDateTo(e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Summary & Action Buttons */}
          <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5 text-xs">
              <p className="font-semibold text-slate-900 tabular-nums">
                Ringkasan Ekspor: {activeCount} record siap dicetak atau disimpan
              </p>
              <p className="text-slate-500">{filterSummaryText}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-150"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                {showPreview ? 'Sembunyikan Preview' : 'Tampilkan Preview'}
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                disabled={activeCount === 0}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-navy px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-navy-dark disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors duration-150"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <Printer className="h-4 w-4" aria-hidden="true" />
                Unduh / Cetak PDF
              </button>
            </div>
          </div>
        </div>

        {/* Printable Document Preview */}
        {showPreview && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated print-only-container space-y-5">
            <div className="border-b-2 border-brand-navy pb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                  KPwBI Cirebon • Rekapitulasi Internal
                </p>
                <h2 className="mt-1 text-xl font-bold text-brand-navy">
                  BI SADAR — {documentTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Kriteria filter: {filterSummaryText}
                </p>
              </div>
              <div className="text-xs text-slate-600 sm:text-right space-y-0.5 tabular-nums">
                <p>
                  Tanggal Cetak:{' '}
                  <strong className="font-semibold text-slate-900">
                    {formatDateOnlyId(getTodayISODate())}
                  </strong>
                </p>
                <p>
                  Dicetak oleh:{' '}
                  <strong className="font-semibold text-slate-900">
                    {currentUser?.display_name ?? '-'}
                  </strong>
                </p>
                <p>
                  Total Record:{' '}
                  <strong className="font-semibold text-slate-900">
                    {activeCount}
                  </strong>
                </p>
              </div>
            </div>

            {activeCount === 0 ? (
              <EmptyState
                title="Tidak ada data sesuai filter"
                description="Sesuaikan filter ekspor untuk melihat data pada preview dokumen."
              />
            ) : docType === 'assets' ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-50 text-slate-700">
                      <th className="p-2.5 font-semibold">No</th>
                      <th className="p-2.5 font-semibold">Nomor Inventaris</th>
                      <th className="p-2.5 font-semibold">Nama Aset</th>
                      <th className="p-2.5 font-semibold">Nilai QR Code</th>
                      <th className="p-2.5 font-semibold">Lokasi</th>
                      <th className="p-2.5 font-semibold">Status Aset</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredAssets.map((a, idx) => (
                      <tr key={a.id}>
                        <td className="p-2.5 tabular-nums">{idx + 1}</td>
                        <td className="p-2.5 font-mono font-semibold tabular-nums">
                          {a.asset_code}
                        </td>
                        <td className="p-2.5 font-semibold text-slate-900">
                          {a.asset_name}
                        </td>
                        <td className="p-2.5 font-mono">{a.barcode_value}</td>
                        <td className="p-2.5">{formatAssetLocation(a)}</td>
                        <td className="p-2.5 font-semibold">{a.status_aset}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : docType === 'damages' ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-50 text-slate-700">
                      <th className="p-2.5 font-semibold">Nomor</th>
                      <th className="p-2.5 font-semibold">Sumber Pencatatan</th>
                      <th className="p-2.5 font-semibold">Aset &amp; Kode</th>
                      <th className="p-2.5 font-semibold">Tingkat</th>
                      <th className="p-2.5 font-semibold">Status / Tindakan</th>
                      <th className="p-2.5 font-semibold">Pencatat</th>
                      <th className="p-2.5 font-semibold">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredDamages.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2.5 font-mono font-semibold tabular-nums">
                          {row.docNumber}
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-[11px] font-medium ${
                              row.sourceLabel === 'Temuan Internal'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-blue-50 text-brand-navy'
                            }`}
                          >
                            {row.sourceLabel}
                          </span>
                        </td>
                        <td className="p-2.5">
                          <p className="font-semibold text-slate-900">
                            {row.assetName}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {row.assetCode}
                          </p>
                        </td>
                        <td className="p-2.5 font-medium">{row.severity}</td>
                        <td className="p-2.5">{row.statusOrAction}</td>
                        <td className="p-2.5">{row.actorName}</td>
                        <td className="p-2.5 tabular-nums">
                          {formatDateTimeId(row.dateIso)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-50 text-slate-700">
                      <th className="p-2.5 font-semibold">Nomor</th>
                      <th className="p-2.5 font-semibold">Aset Terkait</th>
                      <th className="p-2.5 font-semibold">Jenis Pekerjaan</th>
                      <th className="p-2.5 font-semibold">Rencana</th>
                      <th className="p-2.5 font-semibold">Aktual</th>
                      <th className="p-2.5 font-semibold">Status</th>
                      <th className="p-2.5 font-semibold">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredMaintenance.map(
                      ({ rec, displayStatus, asset }) => (
                        <tr key={rec.id}>
                          <td className="p-2.5 font-mono font-semibold tabular-nums">
                            {rec.maintenance_number}
                          </td>
                          <td className="p-2.5">
                            <p className="font-semibold text-slate-900">
                              {asset?.asset_name ?? '-'}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {asset?.asset_code ?? '-'}
                            </p>
                          </td>
                          <td className="p-2.5">{rec.maintenance_type}</td>
                          <td className="p-2.5 tabular-nums">
                            {formatDateOnlyId(rec.planned_date)}
                          </td>
                          <td className="p-2.5 tabular-nums">
                            {formatDateOnlyId(rec.actual_date)}
                          </td>
                          <td className="p-2.5 font-semibold">{displayStatus}</td>
                          <td className="p-2.5">{rec.result_note ?? '-'}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-500 flex flex-wrap justify-between gap-2">
              <span>
                BI SADAR — Sistem Informasi Pengelolaan Aset KPwBI Cirebon
              </span>
              <span>Dokumen Rekapitulasi Internal</span>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
