export type UserRole = 'admin' | 'user';

export interface DemoUser {
  id: string;
  display_name: string;
  email: string;
  role: UserRole;
  unit: string;
  jabatan: string;
}

export type LocationType = 'Gedung Kantor' | 'Rumah Dinas';

export type FloorName = 'Basement' | 'Lantai 1' | 'Lantai 2' | 'Lantai 3';

export type AssetStatus = 'Baik' | 'Rusak' | 'Pemeliharaan' | 'Nonaktif';

export interface Asset {
  id: string;
  asset_code: string;
  asset_name: string;
  barcode_value: string;
  location_type: LocationType;
  floor_name: FloorName | null;
  room_name: string;
  status_aset: AssetStatus;
  photo_ref: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export type DamageSeverity = 'Ringan' | 'Sedang' | 'Berat';

export type ReportStatus = 'Baru' | 'Dalam Penanganan' | 'Selesai' | 'Ditolak';

export interface DamageReport {
  id: string;
  report_number: string;
  asset_id: string;
  reporter_id: string;
  severity: DamageSeverity;
  description: string;
  photo_ref: string;
  status: ReportStatus;
  reported_at: string;
  updated_at: string;
}

export interface ReportUpdate {
  id: string;
  report_id: string;
  updated_by: string;
  previous_status: ReportStatus | null;
  new_status: ReportStatus;
  admin_note: string;
  created_at: string;
}

export type FindingActionType =
  | 'update_status'
  | 'create_maintenance'
  | 'direct_handling';

export interface InternalFinding {
  id: string;
  finding_number: string;
  asset_id: string;
  created_by: string;
  severity: DamageSeverity;
  description: string;
  photo_ref: string;
  action_type: FindingActionType | null;
  action_note: string | null;
  updated_asset_status: AssetStatus | null;
  maintenance_id: string | null;
  created_at: string;
}

export type MaintenanceRawStatus = 'Terjadwal' | 'Dalam Proses' | 'Selesai';
export type MaintenanceDisplayStatus = MaintenanceRawStatus | 'Terlambat';

export interface MaintenanceRecord {
  id: string;
  maintenance_number: string;
  asset_id: string;
  maintenance_type: string;
  planned_date: string;
  actual_date: string | null;
  status: MaintenanceRawStatus;
  work_description: string;
  result_note: string | null;
  created_by: string;
  created_at: string;
}

export type NotificationType =
  | 'new_report'
  | 'report_update'
  | 'maintenance_due';

export type NotificationRelatedType = 'report' | 'maintenance' | 'asset';

export interface AppNotification {
  id: string;
  recipient_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_type: NotificationRelatedType;
  related_id: string;
  is_read: boolean;
  created_at: string;
}

export type PdfDocumentType = 'assets' | 'damages' | 'maintenance';

export type AppRoute =
  | { page: 'login' }
  | { page: 'dashboard' }
  | { page: 'assets' }
  | { page: 'asset-detail'; assetId: string }
  | { page: 'asset-form'; assetId?: string }
  | { page: 'scan-qr' }
  | { page: 'report-create'; assetId: string }
  | { page: 'reports' }
  | { page: 'my-reports' }
  | { page: 'report-detail'; reportId: string }
  | { page: 'findings' }
  | { page: 'finding-detail'; findingId: string }
  | { page: 'maintenance' }
  | { page: 'maintenance-detail'; maintenanceId: string }
  | { page: 'notifications' }
  | { page: 'export-pdf' };
