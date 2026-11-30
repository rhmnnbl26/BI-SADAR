import React, { useMemo, useState } from 'react';
import {
  Eye,
  Filter,
  MapPin,
  Pencil,
  Plus,
  QrCode,
  Search,
  Wrench,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { AssetStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { AssetStatus, FloorName, LocationType } from '../types/domain';
import {
  ASSET_STATUS_OPTIONS,
  computeMaintenanceDisplayStatus,
  filterAssets,
  FLOOR_OPTIONS,
  formatAssetLocation,
  LOCATION_TYPE_OPTIONS,
} from '../utils/businessLogic';

export const AssetsPage: React.FC = () => {
  const { currentUser, assets, maintenanceRecords, navigate } = useApp();

  const [search, setSearch] = useState('');
  const [locationType, setLocationType] = useState<'ALL' | LocationType>('ALL');
  const [floorName, setFloorName] = useState<'ALL' | FloorName>('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'ACTIVE_DEFAULT' | 'ALL' | AssetStatus
  >('ACTIVE_DEFAULT');

  const filteredAssets = useMemo(
    () =>
      filterAssets(assets, {
        search,
        locationType,
        floorName,
        statusFilter,
      }),
    [assets, search, locationType, floorName, statusFilter]
  );

  const activeMaintMap = useMemo(() => {
    const map = new Map<string, { count: number; hasOverdue: boolean }>();
    maintenanceRecords.forEach((m) => {
      if (m.status === 'Selesai') return;
      const display = computeMaintenanceDisplayStatus(m);
      const prev = map.get(m.asset_id) ?? { count: 0, hasOverdue: false };
      map.set(m.asset_id, {
        count: prev.count + 1,
        hasOverdue: prev.hasOverdue || display === 'Terlambat',
      });
    });
    return map;
  }, [maintenanceRecords]);

  const handleResetFilters = () => {
    setSearch('');
    setLocationType('ALL');
    setFloorName('ALL');
    setStatusFilter('ACTIVE_DEFAULT');
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <AppShell
      title="Daftar Aset"
      subtitle="Cari, filter, dan periksa data inventaris aset KPwBI Cirebon"
    >
      <div className="space-y-5">
        {/* Top Action & Filter Bar */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Cari nama aset atau nomor inventaris"
                placeholder="Cari nama aset atau nomor inventaris (mis. INV-CRB-2024-001)..."
                className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-4 text-sm text-slate-800 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'scan-qr' })}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors duration-150"
              >
                <QrCode className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Scan QR Code
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'asset-form' })}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-primary-hover transition-colors duration-150"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah Aset
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="asset-loc-filter"
                className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600"
              >
                <Filter className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Jenis Lokasi
              </label>
              <select
                id="asset-loc-filter"
                value={locationType}
                onChange={(e) => {
                  const next = e.target.value as 'ALL' | LocationType;
                  setLocationType(next);
                  if (next !== 'Gedung Kantor') setFloorName('ALL');
                }}
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-primary focus:outline-none"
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
              <label
                htmlFor="asset-floor-filter"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Lantai (Gedung Kantor)
              </label>
              <select
                id="asset-floor-filter"
                value={floorName}
                disabled={locationType !== 'Gedung Kantor'}
                onChange={(e) =>
                  setFloorName(e.target.value as 'ALL' | FloorName)
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 disabled:bg-slate-100 disabled:text-slate-400 focus:border-brand-primary focus:outline-none"
              >
                <option value="ALL">
                  {locationType === 'Gedung Kantor'
                    ? 'Semua Lantai'
                    : 'Pilih Gedung Kantor dahulu'}
                </option>
                {FLOOR_OPTIONS.map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="asset-status-filter"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Status Aset
              </label>
              <select
                id="asset-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'ACTIVE_DEFAULT' | 'ALL' | AssetStatus
                  )
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-primary focus:outline-none"
              >
                <option value="ACTIVE_DEFAULT">
                  Aktif (Sembunyikan Nonaktif)
                </option>
                <option value="ALL">Semua Status (Termasuk Nonaktif)</option>
                {ASSET_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div className="text-xs text-slate-500 py-2">
                Menampilkan{' '}
                <span className="font-semibold text-slate-900 tabular-nums">
                  {filteredAssets.length}
                </span>{' '}
                aset
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors duration-150"
              >
                Reset Filter
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredAssets.length === 0 ? (
          <EmptyState
            title="Tidak ada aset yang sesuai"
            description="Coba ubah kata kunci pencarian, lokasi, atau filter status aset."
            action={
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
              >
                Tampilkan Daftar Aktif
              </button>
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-4 py-3.5">Aset</th>
                      <th className="px-4 py-3.5">Nomor Inventaris</th>
                      <th className="px-4 py-3.5">Lokasi</th>
                      <th className="px-4 py-3.5">Status Aset</th>
                      <th className="px-4 py-3.5">Maintenance</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAssets.map((asset) => {
                      const mnt = activeMaintMap.get(asset.id);
                      return (
                        <tr
                          key={asset.id}
                          onClick={() =>
                            navigate({ page: 'asset-detail', assetId: asset.id })
                          }
                          className="cursor-pointer hover:bg-slate-50/80 transition-colors duration-150"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={asset.photo_ref}
                                alt={asset.asset_name}
                                className="h-12 w-16 shrink-0 rounded-md border border-slate-200 object-cover bg-slate-50"
                              />
                              <p className="font-semibold text-slate-900 line-clamp-2">
                                {asset.asset_name}
                              </p>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy tabular-nums">
                            {asset.asset_code}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            {formatAssetLocation(asset)}
                          </td>
                          <td className="px-4 py-3">
                            <AssetStatusBadge status={asset.status_aset} />
                          </td>
                          <td className="px-4 py-3">
                            {mnt ? (
                              <span
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium border whitespace-nowrap ${
                                  mnt.hasOverdue
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : 'bg-blue-50 text-brand-navy border-blue-200'
                                }`}
                              >
                                <Wrench className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span className="tabular-nums">{mnt.count} aktif</span>
                                {mnt.hasOverdue ? ' (Terlambat)' : ''}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">
                                Tidak ada jadwal aktif
                              </span>
                            )}
                          </td>
                          <td
                            className="px-4 py-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate({
                                    page: 'asset-detail',
                                    assetId: asset.id,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                Detail
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate({
                                      page: 'asset-form',
                                      assetId: asset.id,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  Edit
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card List */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredAssets.map((asset) => {
                const mnt = activeMaintMap.get(asset.id);
                return (
                  <div
                    key={asset.id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate({ page: 'asset-detail', assetId: asset.id })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate({ page: 'asset-detail', assetId: asset.id });
                      }
                    }}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card hover:bg-slate-50/70 transition-colors duration-150"
                  >
                    <div className="flex gap-3">
                      <img
                        src={asset.photo_ref}
                        alt={asset.asset_name}
                        className="h-20 w-24 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-50"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                          {asset.asset_name}
                        </p>
                        <p className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                          {asset.asset_code}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <AssetStatusBadge status={asset.status_aset} />
                          {mnt && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium border ${
                                mnt.hasOverdue
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : 'bg-blue-50 text-brand-navy border-blue-200'
                              }`}
                            >
                              <Wrench className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {mnt.count} Maintenance
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">
                          {formatAssetLocation(asset)}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-brand-primary pl-2">
                        Detail →
                      </span>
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
