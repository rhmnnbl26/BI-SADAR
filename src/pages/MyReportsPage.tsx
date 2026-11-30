import React, { useMemo, useState } from 'react';
import { Eye, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { ReportStatusBadge, SeverityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { ReportStatus } from '../types/domain';
import { formatDateTimeId } from '../utils/businessLogic';

export const MyReportsPage: React.FC = () => {
  const { currentUser, reports, getAssetById, navigate } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReportStatus>('ALL');

  const myReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports
      .filter((r) => {
        if (r.reporter_id !== currentUser?.id) return false;
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (q) {
          const asset = getAssetById(r.asset_id);
          const hay = [
            r.report_number,
            asset?.asset_name ?? '',
            asset?.asset_code ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }, [reports, currentUser, statusFilter, search, getAssetById]);

  return (
    <AppShell
      title="Laporan Saya"
      subtitle={`Menampilkan riwayat laporan kerusakan milik ${currentUser?.display_name ?? ''}`}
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
              aria-label="Cari nomor laporan atau nama aset"
              placeholder="Cari nomor laporan atau nama aset..."
              className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-sm focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <select
            aria-label="Filter status laporan"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | ReportStatus)
            }
            className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-brand-primary focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            <option value="Baru">Baru</option>
            <option value="Dalam Penanganan">Dalam Penanganan</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
          <button
            type="button"
            onClick={() => navigate({ page: 'assets' })}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-150"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Lapor dari Daftar Aset
          </button>
        </div>

        {myReports.length === 0 ? (
          <EmptyState
            title="Belum ada laporan yang sesuai"
            description="Anda dapat mencari aset pada Daftar Aset atau memindai QR Code untuk mengirim laporan kerusakan baru."
            action={
              <button
                type="button"
                onClick={() => navigate({ page: 'assets' })}
                className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
              >
                Cari Aset
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {myReports.map((r) => {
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
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-card hover:border-brand-primary/50 hover:bg-slate-50/70 transition-colors duration-150"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-navy tabular-nums">
                          {r.report_number}
                        </span>
                        <span className="text-xs text-slate-400">
                          • Dilaporkan {formatDateTimeId(r.reported_at)}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {asset?.asset_name ?? '-'}
                      </h3>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {asset?.asset_code ?? '-'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SeverityBadge severity={r.severity} />
                      <ReportStatusBadge status={r.status} />
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 line-clamp-2">
                    {r.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                    <span>
                      Pembaruan terakhir: {formatDateTimeId(r.updated_at)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-primary">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Lihat Detail &amp; Timeline →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
};
