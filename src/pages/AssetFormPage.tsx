import React, { useState } from 'react';
import { ArrowLeft, Info, Save } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PhotoUploader } from '../components/ui/PhotoUploader';
import { useApp } from '../context/AppContext';
import { AssetStatus, FloorName, LocationType } from '../types/domain';
import { PRESET_ASSET_PHOTO_OPTIONS } from '../utils/assetThumbnails';
import {
  ASSET_STATUS_OPTIONS,
  FLOOR_OPTIONS,
  LOCATION_TYPE_OPTIONS,
} from '../utils/businessLogic';

export const AssetFormPage: React.FC<{ assetId?: string }> = ({ assetId }) => {
  const { getAssetById, createAsset, updateAsset, navigate } = useApp();
  const existing = assetId ? getAssetById(assetId) : undefined;
  const isEdit = Boolean(existing);

  const [assetCode, setAssetCode] = useState(existing?.asset_code ?? '');
  const [assetName, setAssetName] = useState(existing?.asset_name ?? '');
  const [barcodeValue, setBarcodeValue] = useState(existing?.barcode_value ?? '');
  const [locationType, setLocationType] = useState<LocationType>(
    existing?.location_type ?? 'Gedung Kantor'
  );
  const [floorName, setFloorName] = useState<FloorName | ''>(
    existing?.floor_name ?? ''
  );
  const [roomName, setRoomName] = useState(existing?.room_name ?? '');
  const [statusAset, setStatusAset] = useState<AssetStatus>(
    existing?.status_aset ?? 'Baik'
  );
  const [photoRef, setPhotoRef] = useState(existing?.photo_ref ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const payload = {
      asset_code: assetCode,
      asset_name: assetName,
      barcode_value: barcodeValue,
      location_type: locationType,
      floor_name:
        locationType === 'Gedung Kantor' ? (floorName as FloorName) || null : null,
      room_name: roomName,
      status_aset: statusAset,
      photo_ref: photoRef,
      description,
    };

    const result =
      isEdit && existing
        ? updateAsset(existing.id, payload)
        : createAsset(payload);

    if (!result.ok) {
      setFormError(result.error ?? 'Gagal menyimpan data aset.');
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }

    if (result.data) {
      navigate({ page: 'asset-detail', assetId: result.data.id });
    } else {
      navigate({ page: 'assets' });
    }
  };

  return (
    <AppShell
      title={isEdit ? 'Edit Data Aset' : 'Tambah Aset Baru'}
      subtitle="Lengkapi identitas unik, lokasi penempatan, status, dan foto aset"
    >
      <div className="max-w-3xl space-y-5">
        <button
          type="button"
          onClick={() =>
            isEdit && existing
              ? navigate({ page: 'asset-detail', assetId: existing.id })
              : navigate({ page: 'assets' })
          }
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Batal &amp; Kembali
        </button>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-card space-y-6"
          noValidate
        >
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {formError}
            </div>
          )}

          {/* Group 1: Identitas Aset */}
          <div className="space-y-4">
            <h2 className="border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Identitas Aset
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="asset-code-input"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Nomor Inventaris <span className="text-rose-600">*</span>
                </label>
                <input
                  id="asset-code-input"
                  type="text"
                  value={assetCode}
                  onChange={(e) => setAssetCode(e.target.value)}
                  aria-describedby={fieldErrors.asset_code ? 'asset-code-error' : undefined}
                  placeholder="Contoh: INV-CRB-2026-021"
                  className={`w-full min-h-[42px] rounded-lg border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.asset_code
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
                  }`}
                />
                {fieldErrors.asset_code && (
                  <p id="asset-code-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.asset_code}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="barcode-input"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Nilai QR Code <span className="text-rose-600">*</span>
                </label>
                <input
                  id="barcode-input"
                  type="text"
                  value={barcodeValue}
                  onChange={(e) => setBarcodeValue(e.target.value)}
                  aria-describedby={fieldErrors.barcode_value ? 'barcode-error' : undefined}
                  placeholder="Contoh: QR-BI-CRB-021"
                  className={`w-full min-h-[42px] rounded-lg border px-3.5 py-2 font-mono text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.barcode_value
                      ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
                  }`}
                />
                <p className="mt-1 text-xs text-slate-500">
                  Nilai unik identitas label QR aset.
                </p>
                {fieldErrors.barcode_value && (
                  <p id="barcode-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.barcode_value}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="asset-name-input"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Nama Aset <span className="text-rose-600">*</span>
              </label>
              <input
                id="asset-name-input"
                type="text"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                aria-describedby={fieldErrors.asset_name ? 'asset-name-error' : undefined}
                placeholder="Contoh: Laptop Dell Latitude 5440"
                className={`w-full min-h-[42px] rounded-lg border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.asset_name
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
                }`}
              />
              {fieldErrors.asset_name && (
                <p id="asset-name-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.asset_name}
                </p>
              )}
            </div>
          </div>

          {/* Group 2: Lokasi */}
          <div className="space-y-4">
            <h2 className="border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              2. Lokasi Penempatan
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="location-type-select"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Jenis Lokasi <span className="text-rose-600">*</span>
                </label>
                <select
                  id="location-type-select"
                  value={locationType}
                  onChange={(e) => {
                    const next = e.target.value as LocationType;
                    setLocationType(next);
                    if (next === 'Rumah Dinas') {
                      setFloorName('');
                    }
                  }}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-brand-primary focus:outline-none"
                >
                  {LOCATION_TYPE_OPTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {locationType === 'Gedung Kantor' ? (
                <div>
                  <label
                    htmlFor="floor-select"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Lantai <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="floor-select"
                    value={floorName}
                    onChange={(e) =>
                      setFloorName(e.target.value as FloorName | '')
                    }
                    aria-describedby={fieldErrors.floor_name ? 'floor-error' : undefined}
                    className={`w-full min-h-[42px] rounded-lg border bg-white px-3.5 py-2 text-sm focus:outline-none ${
                      fieldErrors.floor_name
                        ? 'border-rose-400 bg-rose-50/30'
                        : 'border-slate-200 focus:border-brand-primary'
                    }`}
                  >
                    <option value="">-- Pilih Lantai --</option>
                    {FLOOR_OPTIONS.map((fl) => (
                      <option key={fl} value={fl}>
                        {fl}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.floor_name && (
                    <p id="floor-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                      {fieldErrors.floor_name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex items-center">
                  Field lantai tidak digunakan untuk lokasi Rumah Dinas.
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="room-name-input"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Nama Ruangan <span className="text-rose-600">*</span>
              </label>
              <input
                id="room-name-input"
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                aria-describedby={fieldErrors.room_name ? 'room-name-error' : undefined}
                placeholder="Contoh: Ruang Rapat Ciremai atau Ruang Tamu — Blok A"
                className={`w-full min-h-[42px] rounded-lg border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.room_name
                    ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
                }`}
              />
              {fieldErrors.room_name && (
                <p id="room-name-error" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.room_name}
                </p>
              )}
            </div>
          </div>

          {/* Group 3: Status, Foto & Keterangan */}
          <div className="space-y-4">
            <h2 className="border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              3. Status, Foto &amp; Keterangan
            </h2>

            <div>
              <label
                htmlFor="status-aset-select"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Status Aset <span className="text-rose-600">*</span>
              </label>
              <select
                id="status-aset-select"
                value={statusAset}
                onChange={(e) => setStatusAset(e.target.value as AssetStatus)}
                className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-brand-primary focus:outline-none"
              >
                {ASSET_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <PhotoUploader
              label="Foto Aset"
              value={photoRef}
              onChange={setPhotoRef}
              error={fieldErrors.photo_ref}
              presetOptions={PRESET_ASSET_PHOTO_OPTIONS}
              helperText="Wajib diisi. Unggah JPEG/PNG/WebP maks 5 MB atau pilih gambar standar kategori aset."
            />

            <div>
              <label
                htmlFor="asset-desc-input"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Keterangan Tambahan (Opsional)
              </label>
              <textarea
                id="asset-desc-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan spesifikasi atau keterangan kondisi aset..."
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 text-brand-primary mt-0.5" aria-hidden="true" />
              <span>
                Riwayat pemeliharaan dikelola terpisah pada modul Maintenance
                dan ditampilkan otomatis di halaman Detail Aset.
              </span>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() =>
                isEdit && existing
                  ? navigate({ page: 'asset-detail', assetId: existing.id })
                  : navigate({ page: 'assets' })
              }
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary-hover transition-colors duration-150"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isEdit ? 'Simpan Perubahan Aset' : 'Simpan Aset Baru'}
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
