import React, { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ReportStatusBadge, SeverityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { DamageSeverity, ReportStatus } from '../types/domain';
import { formatDateTimeId } from '../utils/businessLogic';

export const ReportsPage: React.FC = () => {
  const { reports, getAssetById, getUserById, navigate } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReportStatus>('ALL');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | DamageSeverity>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports
      .filter((r) => {
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (severityFilter !== 'ALL' && r.severity !== severityFilter)
          return false;

        const reportDateOnly = r.reported_at.slice(0, 10);
        if (dateFrom && reportDateOnly < dateFrom) return false;
        if (dateTo && reportDateOnly > dateTo) return false;

        if (q) {
          const asset = getAssetById(r.asset_id);
          const reporter = getUserById(r.reporter_id);
          const hay = [
            r.report_number,
            asset?.asset_name ?? '',
            asset?.asset_code ?? '',
            reporter?.display_name ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }, [
    reports,
    statusFilter,
    severityFilter,
    dateFrom,
    dateTo,
    search,
    getAssetById,
    getUserById,
  ]);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setSeverityFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <AppShell
      title="Laporan Kerusakan Pengguna"
      subtitle="Daftar seluruh laporan kerusakan aset yang dikirimkan oleh pegawai"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari laporan kerusakan"
              placeholder="Cari nomor laporan, nama aset, nomor inventaris, atau nama pelapor..."
              className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-sm focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label
                htmlFor="rep-status-filter"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Status Laporan
              </label>
              <select
                id="rep-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'ALL' | ReportStatus)
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              >
                <option value="ALL">Semua Status</option>
                <option value="Baru">Baru</option>
                <option value="Dalam Penanganan">Dalam Penanganan</option>
                <option value="Selesai">Selesai</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="rep-sev-filter"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Tingkat Kerusakan
              </label>
              <select
                id="rep-sev-filter"
                value={severityFilter}
                onChange={(e) =>
                  setSeverityFilter(e.target.value as 'ALL' | DamageSeverity)
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              >
                <option value="ALL">Semua Tingkat</option>
                <option value="Ringan">Ringan</option>
                <option value="Sedang">Sedang</option>
                <option value="Berat">Berat</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="rep-date-from"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Dari Tanggal
              </label>
              <input
                id="rep-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="rep-date-to"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Sampai Tanggal
              </label>
              <input
                id="rep-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div className="flex items-end justify-between gap-2">
              <span className="py-2 text-xs text-slate-500">
                <strong className="font-semibold text-slate-900 tabular-nums">
                  {filteredReports.length}
                </strong>{' '}
                laporan
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <EmptyState
            title="Tidak ada laporan ditemukan"
            description="Coba ubah filter status, tingkat kerusakan, atau rentang tanggal."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
              >
                Reset Filter
              </button>
            }
          />
        ) : (
          <>
            <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-4 py-3.5">Nomor &amp; Tanggal</th>
                      <th className="px-4 py-3.5">Aset Terkait</th>
                      <th className="px-4 py-3.5">Pelapor</th>
                      <th className="px-4 py-3.5">Tingkat</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Pembaruan Terakhir</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReports.map((r) => {
                      const asset = getAssetById(r.asset_id);
                      const reporter = getUserById(r.reporter_id);
                      return (
                        <tr
                          key={r.id}
                          onClick={() =>
                            navigate({ page: 'report-detail', reportId: r.id })
                          }
                          className="cursor-pointer hover:bg-slate-50/80 transition-colors duration-150"
                        >
                          <td className="px-4 py-3">
                            <p className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                              {r.report_number}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatDateTimeId(r.reported_at)}
                            </p>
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
                            {reporter?.display_name ?? '-'}
                          </td>
                          <td className="px-4 py-3">
                            <SeverityBadge severity={r.severity} />
                          </td>
                          <td className="px-4 py-3">
                            <ReportStatusBadge status={r.status} />
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {formatDateTimeId(r.updated_at)}
                          </td>
                          <td
                            className="px-4 py-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                navigate({
                                  page: 'report-detail',
                                  reportId: r.id,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              Tindak Lanjuti
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredReports.map((r) => {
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
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-card space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                        {r.report_number}
                      </span>
                      <ReportStatusBadge status={r.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {asset?.asset_name ?? '-'}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {r.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                      <span>Pelapor: {reporter?.display_name ?? '-'}</span>
                      <SeverityBadge severity={r.severity} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
};
