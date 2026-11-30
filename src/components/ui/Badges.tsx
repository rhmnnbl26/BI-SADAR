import React from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  AssetStatus,
  DamageSeverity,
  MaintenanceDisplayStatus,
  ReportStatus,
} from '../../types/domain';
import { cn } from '../../utils/cn';

const baseBadge =
  'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium border whitespace-nowrap';

export const AssetStatusBadge: React.FC<{ status: AssetStatus }> = ({ status }) => {
  switch (status) {
    case 'Baik':
      return (
        <span className={cn(baseBadge, 'bg-emerald-50 text-emerald-800 border-emerald-200')}>
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Baik</span>
        </span>
      );
    case 'Rusak':
      return (
        <span className={cn(baseBadge, 'bg-rose-50 text-rose-800 border-rose-200')}>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Rusak</span>
        </span>
      );
    case 'Pemeliharaan':
      return (
        <span className={cn(baseBadge, 'bg-amber-50 text-amber-800 border-amber-200')}>
          <Wrench className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Pemeliharaan</span>
        </span>
      );
    case 'Nonaktif':
      return (
        <span className={cn(baseBadge, 'bg-slate-100 text-slate-700 border-slate-300')}>
          <Archive className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
          <span>Nonaktif</span>
        </span>
      );
  }
};

export const ReportStatusBadge: React.FC<{ status: ReportStatus }> = ({ status }) => {
  switch (status) {
    case 'Baru':
      return (
        <span className={cn(baseBadge, 'bg-blue-50 text-brand-navy border-blue-200')}>
          <Info className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>Baru</span>
        </span>
      );
    case 'Dalam Penanganan':
      return (
        <span className={cn(baseBadge, 'bg-amber-50 text-amber-800 border-amber-200')}>
          <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Dalam Penanganan</span>
        </span>
      );
    case 'Selesai':
      return (
        <span className={cn(baseBadge, 'bg-emerald-50 text-emerald-800 border-emerald-200')}>
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Selesai</span>
        </span>
      );
    case 'Ditolak':
      return (
        <span className={cn(baseBadge, 'bg-rose-50 text-rose-800 border-rose-200')}>
          <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Ditolak</span>
        </span>
      );
  }
};

export const MaintenanceStatusBadge: React.FC<{
  status: MaintenanceDisplayStatus;
}> = ({ status }) => {
  switch (status) {
    case 'Terjadwal':
      return (
        <span className={cn(baseBadge, 'bg-blue-50 text-brand-navy border-blue-200')}>
          <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>Terjadwal</span>
        </span>
      );
    case 'Dalam Proses':
      return (
        <span className={cn(baseBadge, 'bg-amber-50 text-amber-800 border-amber-200')}>
          <Wrench className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Dalam Proses</span>
        </span>
      );
    case 'Selesai':
      return (
        <span className={cn(baseBadge, 'bg-emerald-50 text-emerald-800 border-emerald-200')}>
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Selesai</span>
        </span>
      );
    case 'Terlambat':
      return (
        <span className={cn(baseBadge, 'bg-rose-50 text-rose-800 border-rose-300')}>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Terlambat</span>
        </span>
      );
  }
};

export const SeverityBadge: React.FC<{ severity: DamageSeverity }> = ({
  severity,
}) => {
  switch (severity) {
    case 'Ringan':
      return (
        <span className={cn(baseBadge, 'bg-slate-50 text-slate-700 border-slate-200')}>
          <span>Ringan</span>
        </span>
      );
    case 'Sedang':
      return (
        <span className={cn(baseBadge, 'bg-amber-50 text-amber-800 border-amber-200')}>
          <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Sedang</span>
        </span>
      );
    case 'Berat':
      return (
        <span className={cn(baseBadge, 'bg-rose-50 text-rose-800 border-rose-200')}>
          <ShieldAlert className="h-3 w-3 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Berat</span>
        </span>
      );
  }
};
