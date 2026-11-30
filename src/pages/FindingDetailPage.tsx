import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { AssetStatusBadge, SeverityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { AssetStatus, FindingActionType } from '../types/domain';
import {
  ASSET_STATUS_OPTIONS,
  formatAssetLocation,
  formatDateTimeId,
  getTodayISODate,
  MAINTENANCE_TYPE_SUGGESTIONS,
} from '../utils/businessLogic';

export const FindingDetailPage: React.FC<{ findingId: string }> = ({
  findingId,
}) => {
  const {
    findings,
    getAssetById,
    getUserById,
    applyFindingAction,
    navigate,
  } = useApp();

  const finding = findings.find((f) => f.id === findingId);
  const asset = finding ? getAssetById(finding.asset_id) : undefined;
  const creator = finding ? getUserById(finding.created_by) : undefined;

  const [selectedAction, setSelectedAction] =
    useState<FindingActionType>('update_status');
  const [newAssetStatus, setNewAssetStatus] = useState<AssetStatus>(
    asset?.status_aset ?? 'Pemeliharaan'
  );
  const [actionNote, setActionNote] = useState('');
  const [mntType, setMntType] = useState(MAINTENANCE_TYPE_SUGGESTIONS[2]);
  const [mntDate, setMntDate] = useState(getTodayISODate());
  const [mntDesc, setMntDesc] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  if (!finding) {
    return (
      <AppShell title="Detail Temuan Internal">
        <EmptyState
          title="Temuan tidak ditemukan"
          description="Data Temuan Internal tidak tersedia."
          action={
            <button
              type="button"
              onClick={() => navigate({ page: 'findings' })}
              className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover"
            >
              Kembali ke Temuan Internal
            </button>
          }
        />
      </AppShell>
    );
  }

  const handleApplyAction = (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    const res = applyFindingAction(finding.id, selectedAction, {
      newAssetStatus,
      actionNote,
      maintenancePayload:
        selectedAction === 'create_maintenance'
          ? {
              maintenance_type: mntType,
              planned_date: mntDate,
              work_description:
                mntDesc.trim() || `Tindak lanjut ${finding.finding_number}: ${finding.description}`,
              status: 'Terjadwal',
              actual_date: null,
              result_note: null,
            }
          : undefined,
    });

    if (!res.ok) {
      setActionError(res.error ?? 'Gagal mencatat tindakan lanjutan.');
      return;
    }

    setActionNote('');
    setMntDesc('');
  };

  return (
    <AppShell
      title={`Detail Temuan ${finding.finding_number}`}
      subtitle={`Dicatat pada ${formatDateTimeId(finding.created_at)}`}
    >
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate({ page: 'findings' })}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Temuan Internal
        </button>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-brand-primary tabular-nums">
                  {finding.finding_number}
                </span>
                <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                  {asset?.asset_name ?? '-'}
                </h2>
              </div>
              <SeverityBadge severity={finding.severity} />
            </div>

            {asset && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <p className="font-mono font-semibold text-brand-navy tabular-nums">
                    {asset.asset_code}
                  </p>
                  <p className="text-slate-600">{formatAssetLocation(asset)}</p>
                  <AssetStatusBadge status={asset.status_aset} />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate({ page: 'asset-detail', assetId: asset.id })
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Detail Aset
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <p className="text-xs text-slate-500">
              Dicatat oleh:{' '}
              <strong className="font-semibold text-slate-800">
                {creator?.display_name ?? '-'}
              </strong>
            </p>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Deskripsi Temuan
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-800">
                {finding.description}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Foto Bukti Temuan
              </p>
              <img
                src={finding.photo_ref}
                alt="Foto bukti temuan"
                className="max-h-72 w-full rounded-lg border border-slate-200 object-cover bg-slate-50"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {finding.action_type ? (
              <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-card space-y-3">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  <h3 className="text-base font-semibold">
                    Tindakan Lanjutan Telah Dicatat
                  </h3>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {finding.action_type === 'update_status' &&
                    `Pembaruan Status Aset (${finding.updated_asset_status ?? '-'})`}
                  {finding.action_type === 'create_maintenance' &&
                    'Pembuatan Jadwal Maintenance'}
                  {finding.action_type === 'direct_handling' &&
                    'Penanganan Langsung'}
                </p>
                {finding.action_note && (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                    {finding.action_note}
                  </p>
                )}
                {finding.maintenance_id && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate({
                        page: 'maintenance-detail',
                        maintenanceId: finding.maintenance_id!,
                      })
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
                  >
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    Lihat Record Maintenance Terkait
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleApplyAction}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4"
              >
                <h3 className="text-base font-semibold text-slate-900">
                  Pilih Tindakan Lanjutan Admin
                </h3>
                <p className="text-xs text-slate-500">
                  Pilih salah satu tindakan untuk menindaklanjuti temuan ini.
                </p>

                {actionError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700"
                  >
                    {actionError}
                  </div>
                )}

                <div className="space-y-2">
                  {[
                    {
                      id: 'update_status' as FindingActionType,
                      label: '1. Perbarui Status Aset',
                      icon: <RefreshCw className="h-4 w-4" aria-hidden="true" />,
                    },
                    {
                      id: 'create_maintenance' as FindingActionType,
                      label: '2. Buat Jadwal Maintenance',
                      icon: <Wrench className="h-4 w-4" aria-hidden="true" />,
                    },
                    {
                      id: 'direct_handling' as FindingActionType,
                      label: '3. Catat Penanganan Langsung',
                      icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedAction(opt.id);
                        setActionError(null);
                      }}
                      className={`flex w-full min-h-[42px] items-center gap-2.5 rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition-colors duration-150 ${
                        selectedAction === opt.id
                          ? 'border-brand-primary bg-brand-tint text-brand-navy'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>

                {selectedAction === 'update_status' && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Status Aset Baru
                      </label>
                      <select
                        value={newAssetStatus}
                        onChange={(e) =>
                          setNewAssetStatus(e.target.value as AssetStatus)
                        }
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      >
                        {ASSET_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Catatan Perubahan (Opsional)
                      </label>
                      <textarea
                        rows={2}
                        value={actionNote}
                        onChange={(e) => setActionNote(e.target.value)}
                        placeholder="Catatan alasan pembaruan status aset..."
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {selectedAction === 'create_maintenance' && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Jenis Pekerjaan *
                      </label>
                      <input
                        type="text"
                        value={mntType}
                        onChange={(e) => setMntType(e.target.value)}
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tanggal Rencana *
                      </label>
                      <input
                        type="date"
                        value={mntDate}
                        onChange={(e) => setMntDate(e.target.value)}
                        className="w-full min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Keterangan Pekerjaan
                      </label>
                      <textarea
                        rows={2}
                        value={mntDesc}
                        onChange={(e) => setMntDesc(e.target.value)}
                        placeholder="Rincian pekerjaan maintenance..."
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {selectedAction === 'direct_handling' && (
                  <div className="pt-1">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Catatan Penanganan Langsung *
                    </label>
                    <textarea
                      rows={3}
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      placeholder="Jelaskan tindakan perbaikan langsung yang dilakukan di lokasi..."
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-lg bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-primary-hover transition-colors duration-150"
                >
                  Simpan Tindakan Lanjutan
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
