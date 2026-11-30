import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { buildInitialData, DEMO_USERS } from '../data/mockData';
import {
  AppNotification,
  AppRoute,
  Asset,
  AssetStatus,
  DamageReport,
  DamageSeverity,
  DemoUser,
  FindingActionType,
  FloorName,
  InternalFinding,
  LocationType,
  MaintenanceRawStatus,
  MaintenanceRecord,
  ReportStatus,
  ReportUpdate,
} from '../types/domain';
import {
  canRoleAccessPage,
  getAllowedNextReportStatuses,
  getTodayISODate,
  isAssetCodeUnique,
  isMaintenanceWithinDays,
  isQrCodeUnique,
} from '../utils/businessLogic';

export interface ToastItem {
  id: string;
  variant: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

export interface AssetInputPayload {
  asset_code: string;
  asset_name: string;
  barcode_value: string;
  location_type: LocationType;
  floor_name: FloorName | null;
  room_name: string;
  status_aset: AssetStatus;
  photo_ref: string;
  description: string;
}

export interface CreateReportPayload {
  asset_id: string;
  severity: DamageSeverity;
  description: string;
  photo_ref: string;
}

export interface CreateFindingPayload {
  asset_id: string;
  severity: DamageSeverity;
  description: string;
  photo_ref: string;
}

export interface CreateMaintenancePayload {
  asset_id: string;
  maintenance_type: string;
  planned_date: string;
  work_description: string;
  status: MaintenanceRawStatus;
  actual_date: string | null;
  result_note: string | null;
}

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: T;
}

interface AppContextValue {
  demoUsers: DemoUser[];
  currentUser: DemoUser | null;
  route: AppRoute;
  routeGuardNotice: string | null;
  clearRouteGuardNotice: () => void;
  assets: Asset[];
  reports: DamageReport[];
  reportUpdates: ReportUpdate[];
  findings: InternalFinding[];
  maintenanceRecords: MaintenanceRecord[];
  notifications: AppNotification[];
  toasts: ToastItem[];
  loginAs: (userId: string) => void;
  logout: () => void;
  navigate: (nextRoute: AppRoute) => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  getUserById: (userId: string) => DemoUser | undefined;
  getAssetById: (assetId: string) => Asset | undefined;
  createAsset: (payload: AssetInputPayload) => ActionResult<Asset>;
  updateAsset: (assetId: string, payload: AssetInputPayload) => ActionResult<Asset>;
  deactivateAsset: (assetId: string) => ActionResult;
  updateAssetStatusOnly: (assetId: string, newStatus: AssetStatus) => ActionResult;
  createDamageReport: (payload: CreateReportPayload) => ActionResult<DamageReport>;
  updateReportStatus: (
    reportId: string,
    newStatus: ReportStatus,
    adminNote: string
  ) => ActionResult;
  createInternalFinding: (payload: CreateFindingPayload) => ActionResult<InternalFinding>;
  applyFindingAction: (
    findingId: string,
    actionType: FindingActionType,
    options: {
      newAssetStatus?: AssetStatus;
      actionNote: string;
      maintenancePayload?: Omit<CreateMaintenancePayload, 'asset_id'>;
    }
  ) => ActionResult;
  createMaintenance: (payload: CreateMaintenancePayload) => ActionResult<MaintenanceRecord>;
  updateMaintenance: (
    maintenanceId: string,
    updates: {
      status: MaintenanceRawStatus;
      planned_date: string;
      work_description: string;
      actual_date: string | null;
      result_note: string | null;
    }
  ) => ActionResult;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  openNotificationTarget: (notification: AppNotification) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function parseHashToRoute(hash: string): AppRoute | null {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return null;
  const parts = clean.split('/');
  const head = parts[0];
  const param = parts[1];

  switch (head) {
    case 'dashboard':
      return { page: 'dashboard' };
    case 'assets':
      return param ? { page: 'asset-detail', assetId: param } : { page: 'assets' };
    case 'asset-new':
      return { page: 'asset-form' };
    case 'asset-edit':
      return param ? { page: 'asset-form', assetId: param } : { page: 'asset-form' };
    case 'scan-qr':
      return { page: 'scan-qr' };
    case 'report-create':
      return param ? { page: 'report-create', assetId: param } : { page: 'assets' };
    case 'reports':
      return param ? { page: 'report-detail', reportId: param } : { page: 'reports' };
    case 'my-reports':
      return { page: 'my-reports' };
    case 'findings':
      return param ? { page: 'finding-detail', findingId: param } : { page: 'findings' };
    case 'maintenance':
      return param ? { page: 'maintenance-detail', maintenanceId: param } : { page: 'maintenance' };
    case 'notifications':
      return { page: 'notifications' };
    case 'export-pdf':
      return { page: 'export-pdf' };
    case 'login':
      return { page: 'login' };
    default:
      return null;
  }
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'login':
      return '#/login';
    case 'dashboard':
      return '#/dashboard';
    case 'assets':
      return '#/assets';
    case 'asset-detail':
      return `#/assets/${route.assetId}`;
    case 'asset-form':
      return route.assetId ? `#/asset-edit/${route.assetId}` : '#/asset-new';
    case 'scan-qr':
      return '#/scan-qr';
    case 'report-create':
      return `#/report-create/${route.assetId}`;
    case 'reports':
      return '#/reports';
    case 'my-reports':
      return '#/my-reports';
    case 'report-detail':
      return `#/reports/${route.reportId}`;
    case 'findings':
      return '#/findings';
    case 'finding-detail':
      return `#/findings/${route.findingId}`;
    case 'maintenance':
      return '#/maintenance';
    case 'maintenance-detail':
      return `#/maintenance/${route.maintenanceId}`;
    case 'notifications':
      return '#/notifications';
    case 'export-pdf':
      return '#/export-pdf';
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initialRef = useRef(buildInitialData());
  const notifiedMaintenanceRef = useRef<Set<string>>(
    new Set(initialRef.current.initialNotifiedMaintenanceIds)
  );

  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [route, setRoute] = useState<AppRoute>({ page: 'login' });
  const [routeGuardNotice, setRouteGuardNotice] = useState<string | null>(null);

  const [assets, setAssets] = useState<Asset[]>(() => initialRef.current.assets);
  const [reports, setReports] = useState<DamageReport[]>(() => initialRef.current.reports);
  const [reportUpdates, setReportUpdates] = useState<ReportUpdate[]>(
    () => initialRef.current.reportUpdates
  );
  const [findings, setFindings] = useState<InternalFinding[]>(
    () => initialRef.current.findings
  );
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>(
    () => initialRef.current.maintenanceRecords
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    () => initialRef.current.notifications
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearRouteGuardNotice = useCallback(() => {
    setRouteGuardNotice(null);
  }, []);

  useEffect(() => {
    if (window.location.hash !== '#/login') {
      window.history.replaceState(null, '', '#/login');
    }
  }, []);

  useEffect(() => {
    const today = getTodayISODate();
    const adminUser = DEMO_USERS.find((u) => u.role === 'admin');
    if (!adminUser) return;

    const newNotifications: AppNotification[] = [];
    maintenanceRecords.forEach((rec) => {
      if (
        isMaintenanceWithinDays(rec, 7, today) &&
        !notifiedMaintenanceRef.current.has(rec.id)
      ) {
        notifiedMaintenanceRef.current.add(rec.id);
        const asset = assets.find((a) => a.id === rec.asset_id);
        newNotifications.push({
          id: `ntf-mnt-${rec.id}-${Date.now()}`,
          recipient_id: adminUser.id,
          type: 'maintenance_due',
          title: `Jadwal Maintenance Mendekat (${rec.maintenance_number})`,
          message: `${asset?.asset_name ?? 'Aset'} dijadwalkan pada ${rec.planned_date}.`,
          related_type: 'maintenance',
          related_id: rec.id,
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }
    });

    if (newNotifications.length > 0) {
      setNotifications((prev) => [...newNotifications, ...prev]);
    }
  }, [maintenanceRecords, assets]);

  const navigate = useCallback(
    (nextRoute: AppRoute) => {
      if (!currentUser) {
        if (nextRoute.page !== 'login') {
          setRouteGuardNotice('Silakan masuk terlebih dahulu untuk mengakses halaman ini.');
          addToast({
            variant: 'warning',
            title: 'Sesi Belum Aktif',
            message: 'Masuk dengan akun Anda untuk melanjutkan.',
          });
        }
        setRoute({ page: 'login' });
        window.location.hash = '#/login';
        return;
      }

      if (nextRoute.page === 'login') {
        setRoute({ page: 'dashboard' });
        window.location.hash = '#/dashboard';
        return;
      }

      if (!canRoleAccessPage(currentUser.role, nextRoute.page)) {
        const msg =
          currentUser.role === 'user'
            ? 'Akses ditolak: halaman ini hanya tersedia untuk Admin Logistik.'
            : 'Akses ditolak: halaman ini hanya tersedia untuk Pegawai / Pengguna Biasa.';
        setRouteGuardNotice(msg);
        addToast({
          variant: 'error',
          title: 'Akses Ditolak',
          message: msg,
        });
        setRoute({ page: 'dashboard' });
        window.location.hash = '#/dashboard';
        return;
      }

      if (
        nextRoute.page === 'report-detail' &&
        currentUser.role === 'user'
      ) {
        const target = reports.find((r) => r.id === nextRoute.reportId);
        if (target && target.reporter_id !== currentUser.id) {
          const msg = 'Anda hanya dapat membuka laporan yang Anda kirimkan sendiri.';
          setRouteGuardNotice(msg);
          addToast({
            variant: 'error',
            title: 'Akses Laporan Ditolak',
            message: msg,
          });
          setRoute({ page: 'my-reports' });
          window.location.hash = '#/my-reports';
          return;
        }
      }

      if (nextRoute.page === 'report-create') {
        const asset = assets.find((a) => a.id === nextRoute.assetId);
        if (asset && asset.status_aset === 'Nonaktif') {
          const msg = 'Aset berstatus Nonaktif tidak dapat menerima laporan kerusakan baru.';
          setRouteGuardNotice(msg);
          addToast({
            variant: 'warning',
            title: 'Aset Nonaktif',
            message: msg,
          });
          setRoute({ page: 'asset-detail', assetId: asset.id });
          window.location.hash = `#/assets/${asset.id}`;
          return;
        }
      }

      setRoute(nextRoute);
      const targetHash = routeToHash(nextRoute);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser, reports, assets, addToast]
  );

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashToRoute(window.location.hash);
      if (parsed) {
        navigate(parsed);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [navigate]);

  const loginAs = useCallback(
    (userId: string) => {
      const found = DEMO_USERS.find((u) => u.id === userId);
      if (!found) return;
      setCurrentUser(found);
      setRouteGuardNotice(null);
      setRoute({ page: 'dashboard' });
      window.location.hash = '#/dashboard';
      addToast({
        variant: 'info',
        title: `Selamat datang, ${found.display_name}`,
        message: `${found.jabatan} — ${found.unit}`,
      });
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setRouteGuardNotice(null);
    setRoute({ page: 'login' });
    window.location.hash = '#/login';
    addToast({
      variant: 'info',
      title: 'Berhasil Keluar',
      message: 'Sesi Anda telah berakhir.',
    });
  }, [addToast]);

  const getUserById = useCallback(
    (userId: string) => DEMO_USERS.find((u) => u.id === userId),
    []
  );

  const getAssetById = useCallback(
    (assetId: string) => assets.find((a) => a.id === assetId),
    [assets]
  );

  const validateAssetPayload = (
    payload: AssetInputPayload,
    excludeAssetId?: string
  ): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!payload.asset_code.trim()) {
      errors.asset_code = 'Nomor inventaris wajib diisi.';
    } else if (!isAssetCodeUnique(assets, payload.asset_code, excludeAssetId)) {
      errors.asset_code =
        'Nomor inventaris sudah terdaftar pada aset lain.';
    }

    if (!payload.asset_name.trim()) {
      errors.asset_name = 'Nama aset wajib diisi.';
    }

    if (!payload.barcode_value.trim()) {
      errors.barcode_value = 'Nilai QR Code wajib diisi.';
    } else if (!isQrCodeUnique(assets, payload.barcode_value, excludeAssetId)) {
      errors.barcode_value =
        'Kode QR sudah digunakan oleh aset lain.';
    }

    if (payload.location_type === 'Gedung Kantor' && !payload.floor_name) {
      errors.floor_name =
        'Lantai wajib dipilih untuk lokasi Gedung Kantor.';
    }

    if (!payload.room_name.trim()) {
      errors.room_name = 'Nama ruangan wajib diisi.';
    }

    if (!payload.photo_ref.trim()) {
      errors.photo_ref = 'Foto aset wajib tersedia.';
    }

    return errors;
  };

  const createAsset = useCallback(
    (payload: AssetInputPayload): ActionResult<Asset> => {
      if (currentUser?.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat menambah aset.' };
      }

      const fieldErrors = validateAssetPayload(payload);
      if (Object.keys(fieldErrors).length > 0) {
        return {
          ok: false,
          error: 'Periksa kembali kolom yang masih bermasalah.',
          fieldErrors,
        };
      }

      const now = new Date().toISOString();
      const newAsset: Asset = {
        id: `ast-${Date.now()}`,
        asset_code: payload.asset_code.trim(),
        asset_name: payload.asset_name.trim(),
        barcode_value: payload.barcode_value.trim(),
        location_type: payload.location_type,
        floor_name:
          payload.location_type === 'Gedung Kantor' ? payload.floor_name : null,
        room_name: payload.room_name.trim(),
        status_aset: payload.status_aset,
        photo_ref: payload.photo_ref,
        description: payload.description.trim(),
        created_at: now,
        updated_at: now,
      };

      setAssets((prev) => [newAsset, ...prev]);
      addToast({
        variant: 'success',
        title: 'Aset Berhasil Ditambahkan',
        message: `${newAsset.asset_name} telah tersimpan dalam daftar aset.`,
      });
      return { ok: true, data: newAsset };
    },
    [currentUser, assets, addToast]
  );

  const updateAsset = useCallback(
    (assetId: string, payload: AssetInputPayload): ActionResult<Asset> => {
      if (currentUser?.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat mengubah data aset.' };
      }

      const existing = assets.find((a) => a.id === assetId);
      if (!existing) {
        return { ok: false, error: 'Data aset tidak ditemukan.' };
      }

      const fieldErrors = validateAssetPayload(payload, assetId);
      if (Object.keys(fieldErrors).length > 0) {
        return {
          ok: false,
          error: 'Periksa kembali kolom yang masih bermasalah.',
          fieldErrors,
        };
      }

      const updated: Asset = {
        ...existing,
        asset_code: payload.asset_code.trim(),
        asset_name: payload.asset_name.trim(),
        barcode_value: payload.barcode_value.trim(),
        location_type: payload.location_type,
        floor_name:
          payload.location_type === 'Gedung Kantor' ? payload.floor_name : null,
        room_name: payload.room_name.trim(),
        status_aset: payload.status_aset,
        photo_ref: payload.photo_ref,
        description: payload.description.trim(),
        updated_at: new Date().toISOString(),
      };

      setAssets((prev) => prev.map((a) => (a.id === assetId ? updated : a)));
      addToast({
        variant: 'success',
        title: 'Data Aset Diperbarui',
        message: `Perubahan pada ${updated.asset_name} telah disimpan.`,
      });
      return { ok: true, data: updated };
    },
    [currentUser, assets, addToast]
  );

  const deactivateAsset = useCallback(
    (assetId: string): ActionResult => {
      if (currentUser?.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat menonaktifkan aset.' };
      }
      const existing = assets.find((a) => a.id === assetId);
      if (!existing) {
        return { ok: false, error: 'Aset tidak ditemukan.' };
      }
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? {
                ...a,
                status_aset: 'Nonaktif',
                updated_at: new Date().toISOString(),
              }
            : a
        )
      );
      addToast({
        variant: 'warning',
        title: 'Aset Dinonaktifkan',
        message: `${existing.asset_name} dipindahkan ke arsip Nonaktif.`,
      });
      return { ok: true };
    },
    [currentUser, assets, addToast]
  );

  const updateAssetStatusOnly = useCallback(
    (assetId: string, newStatus: AssetStatus): ActionResult => {
      if (currentUser?.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat mengubah status aset.' };
      }
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? { ...a, status_aset: newStatus, updated_at: new Date().toISOString() }
            : a
        )
      );
      addToast({
        variant: 'success',
        title: 'Status Aset Diperbarui',
        message: `Status aset diubah menjadi ${newStatus}.`,
      });
      return { ok: true };
    },
    [currentUser, addToast]
  );

  const createDamageReport = useCallback(
    (payload: CreateReportPayload): ActionResult<DamageReport> => {
      if (!currentUser || currentUser.role !== 'user') {
        return {
          ok: false,
          error: 'Hanya Pegawai yang dapat mengirim Laporan Kerusakan.',
        };
      }

      const targetAsset = assets.find((a) => a.id === payload.asset_id);
      if (!targetAsset) {
        return { ok: false, error: 'Aset tidak ditemukan.' };
      }
      if (targetAsset.status_aset === 'Nonaktif') {
        return {
          ok: false,
          error: 'Aset Nonaktif tidak dapat menerima laporan kerusakan baru.',
        };
      }

      const fieldErrors: Record<string, string> = {};
      const descLen = payload.description.trim().length;
      if (descLen < 10 || descLen > 500) {
        fieldErrors.description =
          'Keterangan kerusakan wajib diisi antara 10 hingga 500 karakter.';
      }
      if (!payload.photo_ref) {
        fieldErrors.photo_ref = 'Foto bukti kerusakan wajib dilampirkan.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        return {
          ok: false,
          error: 'Lengkapi data laporan kerusakan sesuai ketentuan.',
          fieldErrors,
        };
      }

      const now = new Date().toISOString();
      const nextNum = String(reports.length + 1).padStart(3, '0');
      const newReport: DamageReport = {
        id: `rpt-${Date.now()}`,
        report_number: `LAP-2026-${nextNum}`,
        asset_id: targetAsset.id,
        reporter_id: currentUser.id,
        severity: payload.severity,
        description: payload.description.trim(),
        photo_ref: payload.photo_ref,
        status: 'Baru',
        reported_at: now,
        updated_at: now,
      };

      const initialUpdate: ReportUpdate = {
        id: `ru-${Date.now()}`,
        report_id: newReport.id,
        updated_by: currentUser.id,
        previous_status: null,
        new_status: 'Baru',
        admin_note: 'Laporan kerusakan dikirim oleh pelapor.',
        created_at: now,
      };

      const adminUser = DEMO_USERS.find((u) => u.role === 'admin');
      const newNotifications: AppNotification[] = adminUser
        ? [
            {
              id: `ntf-${Date.now()}`,
              recipient_id: adminUser.id,
              type: 'new_report',
              title: `Laporan Kerusakan Baru (${newReport.report_number})`,
              message: `${currentUser.display_name} melaporkan kerusakan ${newReport.severity} pada ${targetAsset.asset_name}.`,
              related_type: 'report',
              related_id: newReport.id,
              is_read: false,
              created_at: now,
            },
          ]
        : [];

      setReports((prev) => [newReport, ...prev]);
      setReportUpdates((prev) => [...prev, initialUpdate]);
      if (newNotifications.length > 0) {
        setNotifications((prev) => [...newNotifications, ...prev]);
      }

      addToast({
        variant: 'success',
        title: 'Laporan Kerusakan Terkirim',
        message: `${newReport.report_number} telah tercatat dengan status Baru.`,
      });

      return { ok: true, data: newReport };
    },
    [currentUser, assets, reports.length, addToast]
  );

  const updateReportStatus = useCallback(
    (
      reportId: string,
      newStatus: ReportStatus,
      adminNote: string
    ): ActionResult => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat menindaklanjuti laporan.' };
      }

      const target = reports.find((r) => r.id === reportId);
      if (!target) {
        return { ok: false, error: 'Laporan tidak ditemukan.' };
      }

      const allowed = getAllowedNextReportStatuses(target.status);
      if (!allowed.includes(newStatus)) {
        return {
          ok: false,
          error: `Transisi status dari ${target.status} ke ${newStatus} tidak diizinkan.`,
        };
      }

      const trimmedNote = adminNote.trim();
      if (!trimmedNote) {
        return {
          ok: false,
          error:
            newStatus === 'Ditolak'
              ? 'Alasan penolakan wajib diisi.'
              : 'Catatan tindak lanjut wajib diisi.',
          fieldErrors: {
            admin_note:
              newStatus === 'Ditolak'
                ? 'Alasan penolakan wajib diisi sebelum menolak laporan.'
                : 'Catatan wajib diisi untuk setiap pembaruan status.',
          },
        };
      }

      const now = new Date().toISOString();
      const formattedNote =
        newStatus === 'Ditolak' &&
        !trimmedNote.toLowerCase().startsWith('alasan penolakan:')
          ? `Alasan penolakan: ${trimmedNote}`
          : trimmedNote;

      const newUpdate: ReportUpdate = {
        id: `ru-${Date.now()}`,
        report_id: target.id,
        updated_by: currentUser.id,
        previous_status: target.status,
        new_status: newStatus,
        admin_note: formattedNote,
        created_at: now,
      };

      const notifForReporter: AppNotification = {
        id: `ntf-${Date.now()}`,
        recipient_id: target.reporter_id,
        type: 'report_update',
        title: `Pembaruan Laporan ${target.report_number}`,
        message: `Status berubah dari ${target.status} menjadi ${newStatus}: "${formattedNote}"`,
        related_type: 'report',
        related_id: target.id,
        is_read: false,
        created_at: now,
      };

      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: newStatus, updated_at: now } : r
        )
      );
      setReportUpdates((prev) => [...prev, newUpdate]);
      setNotifications((prev) => [notifForReporter, ...prev]);

      addToast({
        variant: 'success',
        title: 'Status Laporan Diperbarui',
        message: `${target.report_number} kini berstatus ${newStatus}.`,
      });
      return { ok: true };
    },
    [currentUser, reports, addToast]
  );

  const createInternalFinding = useCallback(
    (payload: CreateFindingPayload): ActionResult<InternalFinding> => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat mencatat Temuan Internal.' };
      }

      const fieldErrors: Record<string, string> = {};
      if (!payload.asset_id) {
        fieldErrors.asset_id = 'Aset terkait wajib dipilih.';
      }
      if (!payload.description.trim() || payload.description.trim().length < 10) {
        fieldErrors.description = 'Deskripsi temuan wajib diisi minimal 10 karakter.';
      }
      if (!payload.photo_ref) {
        fieldErrors.photo_ref = 'Foto bukti Temuan Internal wajib dilampirkan.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        return {
          ok: false,
          error: 'Lengkapi seluruh kolom wajib Temuan Internal.',
          fieldErrors,
        };
      }

      const now = new Date().toISOString();
      const nextNum = String(findings.length + 1).padStart(3, '0');
      const newFinding: InternalFinding = {
        id: `tmn-${Date.now()}`,
        finding_number: `TMN-2026-${nextNum}`,
        asset_id: payload.asset_id,
        created_by: currentUser.id,
        severity: payload.severity,
        description: payload.description.trim(),
        photo_ref: payload.photo_ref,
        action_type: null,
        action_note: null,
        updated_asset_status: null,
        maintenance_id: null,
        created_at: now,
      };

      setFindings((prev) => [newFinding, ...prev]);
      addToast({
        variant: 'success',
        title: 'Temuan Internal Tersimpan',
        message: `${newFinding.finding_number} berhasil dicatat.`,
      });
      return { ok: true, data: newFinding };
    },
    [currentUser, findings.length, addToast]
  );

  const createMaintenance = useCallback(
    (payload: CreateMaintenancePayload): ActionResult<MaintenanceRecord> => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat membuat jadwal maintenance.' };
      }

      const fieldErrors: Record<string, string> = {};
      if (!payload.asset_id) {
        fieldErrors.asset_id = 'Aset wajib dipilih.';
      }
      if (!payload.maintenance_type.trim()) {
        fieldErrors.maintenance_type = 'Jenis pekerjaan wajib diisi.';
      }
      if (!payload.planned_date) {
        fieldErrors.planned_date = 'Tanggal rencana wajib diisi.';
      }
      if (payload.status === 'Selesai') {
        if (!payload.actual_date) {
          fieldErrors.actual_date = 'Tanggal aktual wajib diisi bila status Selesai.';
        }
        if (!payload.result_note?.trim()) {
          fieldErrors.result_note = 'Hasil maintenance wajib dicatat bila status Selesai.';
        }
      }

      if (Object.keys(fieldErrors).length > 0) {
        return {
          ok: false,
          error: 'Periksa kembali input jadwal maintenance.',
          fieldErrors,
        };
      }

      const now = new Date().toISOString();
      const nextNum = String(maintenanceRecords.length + 1).padStart(3, '0');
      const newRec: MaintenanceRecord = {
        id: `mnt-${Date.now()}`,
        maintenance_number: `MNT-2026-${nextNum}`,
        asset_id: payload.asset_id,
        maintenance_type: payload.maintenance_type.trim(),
        planned_date: payload.planned_date,
        actual_date: payload.status === 'Selesai' ? payload.actual_date : null,
        status: payload.status,
        work_description: payload.work_description.trim(),
        result_note:
          payload.status === 'Selesai'
            ? payload.result_note?.trim() ?? null
            : null,
        created_by: currentUser.id,
        created_at: now,
      };

      setMaintenanceRecords((prev) => [newRec, ...prev]);
      addToast({
        variant: 'success',
        title: 'Jadwal Maintenance Dibuat',
        message: `${newRec.maintenance_number} telah ditambahkan.`,
      });
      return { ok: true, data: newRec };
    },
    [currentUser, maintenanceRecords.length, addToast]
  );

  const applyFindingAction = useCallback(
    (
      findingId: string,
      actionType: FindingActionType,
      options: {
        newAssetStatus?: AssetStatus;
        actionNote: string;
        maintenancePayload?: Omit<CreateMaintenancePayload, 'asset_id'>;
      }
    ): ActionResult => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat menindaklanjuti temuan.' };
      }
      const finding = findings.find((f) => f.id === findingId);
      if (!finding) {
        return { ok: false, error: 'Temuan Internal tidak ditemukan.' };
      }

      if (actionType === 'update_status') {
        if (!options.newAssetStatus) {
          return { ok: false, error: 'Pilih status aset baru terlebih dahulu.' };
        }
        updateAssetStatusOnly(finding.asset_id, options.newAssetStatus);
        setFindings((prev) =>
          prev.map((f) =>
            f.id === findingId
              ? {
                  ...f,
                  action_type: 'update_status',
                  updated_asset_status: options.newAssetStatus ?? null,
                  action_note:
                    options.actionNote.trim() ||
                    `Status aset diperbarui menjadi ${options.newAssetStatus}.`,
                }
              : f
          )
        );
        return { ok: true };
      }

      if (actionType === 'create_maintenance') {
        if (!options.maintenancePayload) {
          return { ok: false, error: 'Data jadwal maintenance wajib diisi.' };
        }
        const mntRes = createMaintenance({
          ...options.maintenancePayload,
          asset_id: finding.asset_id,
        });
        if (!mntRes.ok || !mntRes.data) {
          return {
            ok: false,
            error: mntRes.error,
            fieldErrors: mntRes.fieldErrors,
          };
        }
        setFindings((prev) =>
          prev.map((f) =>
            f.id === findingId
              ? {
                  ...f,
                  action_type: 'create_maintenance',
                  maintenance_id: mntRes.data!.id,
                  action_note:
                    options.actionNote.trim() ||
                    `Jadwal maintenance ${mntRes.data!.maintenance_number} dibuat.`,
                }
              : f
          )
        );
        return { ok: true };
      }

      if (!options.actionNote.trim()) {
        return {
          ok: false,
          error: 'Catatan penanganan langsung wajib diisi.',
          fieldErrors: { action_note: 'Catatan penanganan langsung wajib diisi.' },
        };
      }

      setFindings((prev) =>
        prev.map((f) =>
          f.id === findingId
            ? {
                ...f,
                action_type: 'direct_handling',
                action_note: options.actionNote.trim(),
              }
            : f
        )
      );
      addToast({
        variant: 'success',
        title: 'Penanganan Langsung Dicatat',
        message: `Tindakan untuk ${finding.finding_number} telah disimpan.`,
      });
      return { ok: true };
    },
    [currentUser, findings, updateAssetStatusOnly, createMaintenance, addToast]
  );

  const updateMaintenance = useCallback(
    (
      maintenanceId: string,
      updates: {
        status: MaintenanceRawStatus;
        planned_date: string;
        work_description: string;
        actual_date: string | null;
        result_note: string | null;
      }
    ): ActionResult => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Hanya Admin yang dapat memperbarui maintenance.' };
      }

      const fieldErrors: Record<string, string> = {};
      if (!updates.planned_date) {
        fieldErrors.planned_date = 'Tanggal rencana wajib diisi.';
      }
      if (updates.status === 'Selesai') {
        if (!updates.actual_date) {
          fieldErrors.actual_date =
            'Tanggal aktual wajib diisi saat menyelesaikan maintenance.';
        }
        if (!updates.result_note?.trim()) {
          fieldErrors.result_note =
            'Hasil maintenance wajib diisi saat pekerjaan selesai.';
        }
      }

      if (Object.keys(fieldErrors).length > 0) {
        return {
          ok: false,
          error: 'Validasi pembaruan maintenance gagal.',
          fieldErrors,
        };
      }

      setMaintenanceRecords((prev) =>
        prev.map((m) =>
          m.id === maintenanceId
            ? {
                ...m,
                status: updates.status,
                planned_date: updates.planned_date,
                work_description: updates.work_description.trim(),
                actual_date:
                  updates.status === 'Selesai' ? updates.actual_date : null,
                result_note:
                  updates.status === 'Selesai'
                    ? updates.result_note?.trim() ?? null
                    : null,
              }
            : m
        )
      );

      addToast({
        variant: 'success',
        title: 'Data Maintenance Diperbarui',
        message:
          updates.status === 'Selesai'
            ? 'Pekerjaan selesai. Periksa status aset secara manual jika perlu diperbarui.'
            : 'Perubahan jadwal dan status pekerjaan telah disimpan.',
      });
      return { ok: true };
    },
    [currentUser, addToast]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) =>
        n.recipient_id === currentUser.id ? { ...n, is_read: true } : n
      )
    );
    addToast({
      variant: 'success',
      title: 'Notifikasi Diperbarui',
      message: 'Semua notifikasi Anda telah ditandai dibaca.',
    });
  }, [currentUser, addToast]);

  const openNotificationTarget = useCallback(
    (notification: AppNotification) => {
      markNotificationRead(notification.id);
      if (notification.related_type === 'report') {
        navigate({ page: 'report-detail', reportId: notification.related_id });
      } else if (notification.related_type === 'maintenance') {
        navigate({
          page: 'maintenance-detail',
          maintenanceId: notification.related_id,
        });
      } else {
        navigate({ page: 'asset-detail', assetId: notification.related_id });
      }
    },
    [markNotificationRead, navigate]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      demoUsers: DEMO_USERS,
      currentUser,
      route,
      routeGuardNotice,
      clearRouteGuardNotice,
      assets,
      reports,
      reportUpdates,
      findings,
      maintenanceRecords,
      notifications,
      toasts,
      loginAs,
      logout,
      navigate,
      addToast,
      dismissToast,
      getUserById,
      getAssetById,
      createAsset,
      updateAsset,
      deactivateAsset,
      updateAssetStatusOnly,
      createDamageReport,
      updateReportStatus,
      createInternalFinding,
      applyFindingAction,
      createMaintenance,
      updateMaintenance,
      markNotificationRead,
      markAllNotificationsRead,
      openNotificationTarget,
    }),
    [
      currentUser,
      route,
      routeGuardNotice,
      clearRouteGuardNotice,
      assets,
      reports,
      reportUpdates,
      findings,
      maintenanceRecords,
      notifications,
      toasts,
      loginAs,
      logout,
      navigate,
      addToast,
      dismissToast,
      getUserById,
      getAssetById,
      createAsset,
      updateAsset,
      deactivateAsset,
      updateAssetStatusOnly,
      createDamageReport,
      updateReportStatus,
      createInternalFinding,
      applyFindingAction,
      createMaintenance,
      updateMaintenance,
      markNotificationRead,
      markAllNotificationsRead,
      openNotificationTarget,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider.');
  }
  return ctx;
}
