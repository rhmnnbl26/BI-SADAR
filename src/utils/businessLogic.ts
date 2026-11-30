import {
  Asset,
  AssetStatus,
  DamageReport,
  FloorName,
  InternalFinding,
  LocationType,
  MaintenanceDisplayStatus,
  MaintenanceRecord,
  ReportStatus,
  UserRole,
} from '../types/domain';

export const FLOOR_OPTIONS: FloorName[] = [
  'Basement',
  'Lantai 1',
  'Lantai 2',
  'Lantai 3',
];

export const LOCATION_TYPE_OPTIONS: LocationType[] = [
  'Gedung Kantor',
  'Rumah Dinas',
];

export const ASSET_STATUS_OPTIONS: AssetStatus[] = [
  'Baik',
  'Rusak',
  'Pemeliharaan',
  'Nonaktif',
];

export const MAINTENANCE_TYPE_SUGGESTIONS: string[] = [
  'Pemeliharaan Preventif',
  'Pembersihan & Kalibrasi',
  'Perbaikan Korektif',
  'Inspeksi Berkala',
  'Penggantian Komponen',
];

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function getTodayISODate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToISODate(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function normalizeQrCode(value: string): string {
  return value.trim().toLowerCase();
}

export function isAssetCodeUnique(
  assets: Asset[],
  assetCode: string,
  excludeAssetId?: string
): boolean {
  const candidate = assetCode.trim();
  if (!candidate) return false;
  return !assets.some(
    (a) => a.id !== excludeAssetId && a.asset_code.trim() === candidate
  );
}

export function isQrCodeUnique(
  assets: Asset[],
  barcodeValue: string,
  excludeAssetId?: string
): boolean {
  const normalized = normalizeQrCode(barcodeValue);
  if (!normalized) return false;
  return !assets.some(
    (a) =>
      a.id !== excludeAssetId &&
      normalizeQrCode(a.barcode_value) === normalized
  );
}

export function findAssetByQrCode(
  assets: Asset[],
  rawQr: string
): Asset | undefined {
  const normalized = normalizeQrCode(rawQr);
  if (!normalized) return undefined;
  return assets.find((a) => normalizeQrCode(a.barcode_value) === normalized);
}

export function formatAssetLocation(asset: Pick<Asset, 'location_type' | 'floor_name' | 'room_name'>): string {
  if (asset.location_type === 'Gedung Kantor' && asset.floor_name) {
    return `${asset.location_type} • ${asset.floor_name} • ${asset.room_name}`;
  }
  return `${asset.location_type} • ${asset.room_name}`;
}

export function computeMaintenanceDisplayStatus(
  record: Pick<MaintenanceRecord, 'status' | 'planned_date'>,
  referenceDateIso: string = getTodayISODate()
): MaintenanceDisplayStatus {
  if (record.status === 'Selesai') {
    return 'Selesai';
  }
  if (record.planned_date < referenceDateIso) {
    return 'Terlambat';
  }
  return record.status;
}

export function isMaintenanceWithinDays(
  record: Pick<MaintenanceRecord, 'status' | 'planned_date'>,
  daysAhead: number = 7,
  referenceDateIso: string = getTodayISODate()
): boolean {
  if (record.status === 'Selesai') return false;
  const maxIso = addDaysToISODate(referenceDateIso, daysAhead);
  return record.planned_date >= referenceDateIso && record.planned_date <= maxIso;
}

export function getAllowedNextReportStatuses(
  currentStatus: ReportStatus
): ReportStatus[] {
  switch (currentStatus) {
    case 'Baru':
      return ['Dalam Penanganan', 'Ditolak'];
    case 'Dalam Penanganan':
      return ['Selesai', 'Ditolak'];
    case 'Selesai':
    case 'Ditolak':
      return [];
  }
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return 'Format foto harus JPEG, PNG, atau WebP.';
  }
  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return 'Ukuran foto maksimal 5 MB.';
  }
  return null;
}

export function formatDateTimeId(isoString: string): string {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateOnlyId(isoDate: string | null): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function canRoleAccessPage(
  role: UserRole,
  page: string
): boolean {
  const adminOnlyPages = new Set([
    'asset-form',
    'reports',
    'findings',
    'finding-detail',
    'maintenance',
    'maintenance-detail',
    'export-pdf',
  ]);
  const userOnlyPages = new Set(['report-create', 'my-reports']);

  if (role === 'user' && adminOnlyPages.has(page)) return false;
  if (role === 'admin' && userOnlyPages.has(page)) return false;
  return true;
}

export interface AssetFilterCriteria {
  search: string;
  locationType: 'ALL' | LocationType;
  floorName: 'ALL' | FloorName;
  statusFilter: 'ACTIVE_DEFAULT' | 'ALL' | AssetStatus;
}

export function filterAssets(
  assets: Asset[],
  criteria: AssetFilterCriteria
): Asset[] {
  const q = criteria.search.trim().toLowerCase();

  return assets.filter((asset) => {
    if (criteria.statusFilter === 'ACTIVE_DEFAULT') {
      if (asset.status_aset === 'Nonaktif') return false;
    } else if (criteria.statusFilter !== 'ALL') {
      if (asset.status_aset !== criteria.statusFilter) return false;
    }

    if (
      criteria.locationType !== 'ALL' &&
      asset.location_type !== criteria.locationType
    ) {
      return false;
    }

    if (
      criteria.locationType === 'Gedung Kantor' &&
      criteria.floorName !== 'ALL' &&
      asset.floor_name !== criteria.floorName
    ) {
      return false;
    }

    if (q) {
      const matchName = asset.asset_name.toLowerCase().includes(q);
      const matchCode = asset.asset_code.toLowerCase().includes(q);
      if (!matchName && !matchCode) return false;
    }

    return true;
  });
}

export interface UnifiedDamageExportRow {
  id: string;
  docNumber: string;
  sourceLabel: 'Laporan Pengguna' | 'Temuan Internal';
  assetId: string;
  assetName: string;
  assetCode: string;
  severity: string;
  statusOrAction: string;
  actorName: string;
  dateIso: string;
  description: string;
}

export function buildUnifiedDamageExportRows(params: {
  reports: DamageReport[];
  findings: InternalFinding[];
  assets: Asset[];
  getUserName: (userId: string) => string;
}): UnifiedDamageExportRow[] {
  const { reports, findings, assets, getUserName } = params;
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const reportRows: UnifiedDamageExportRow[] = reports.map((r) => {
    const asset = assetMap.get(r.asset_id);
    return {
      id: r.id,
      docNumber: r.report_number,
      sourceLabel: 'Laporan Pengguna',
      assetId: r.asset_id,
      assetName: asset?.asset_name ?? 'Aset Tidak Dikenal',
      assetCode: asset?.asset_code ?? '-',
      severity: r.severity,
      statusOrAction: r.status,
      actorName: getUserName(r.reporter_id),
      dateIso: r.reported_at,
      description: r.description,
    };
  });

  const findingRows: UnifiedDamageExportRow[] = findings.map((f) => {
    const asset = assetMap.get(f.asset_id);
    let actionLabel = 'Belum ada tindakan lanjutan';
    if (f.action_type === 'update_status') {
      actionLabel = `Ubah Status Aset (${f.updated_asset_status ?? '-'})`;
    } else if (f.action_type === 'create_maintenance') {
      actionLabel = 'Jadwal Maintenance Dibuat';
    } else if (f.action_type === 'direct_handling') {
      actionLabel = 'Penanganan Langsung';
    }
    return {
      id: f.id,
      docNumber: f.finding_number,
      sourceLabel: 'Temuan Internal',
      assetId: f.asset_id,
      assetName: asset?.asset_name ?? 'Aset Tidak Dikenal',
      assetCode: asset?.asset_code ?? '-',
      severity: f.severity,
      statusOrAction: actionLabel,
      actorName: getUserName(f.created_by),
      dateIso: f.created_at,
      description: f.description,
    };
  });

  return [...reportRows, ...findingRows].sort((a, b) =>
    b.dateIso.localeCompare(a.dateIso)
  );
}
