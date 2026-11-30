import React, { useMemo, useState } from 'react';
import { Bell, Check, CheckCheck, CheckCircle2, Clock, Wrench } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../context/AppContext';
import { formatDateTimeId } from '../utils/businessLogic';
import { cn } from '../utils/cn';

export const NotificationsPage: React.FC = () => {
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openNotificationTarget,
  } = useApp();

  const [filterMode, setFilterMode] = useState<'ALL' | 'UNREAD'>('ALL');

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications
      .filter((n) => n.recipient_id === currentUser.id)
      .filter((n) => (filterMode === 'UNREAD' ? !n.is_read : true))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [notifications, currentUser, filterMode]);

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (n) => n.recipient_id === currentUser?.id && !n.is_read
      ).length,
    [notifications, currentUser]
  );

  return (
    <AppShell
      title="Pusat Notifikasi"
      subtitle="Pemberitahuan pembaruan laporan kerusakan dan pengingat jadwal maintenance"
    >
      <div className="max-w-4xl space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={cn(
                'min-h-[38px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150',
                filterMode === 'ALL'
                  ? 'bg-brand-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('UNREAD')}
              className={cn(
                'min-h-[38px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 tabular-nums',
                filterMode === 'UNREAD'
                  ? 'bg-brand-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              Belum Dibaca ({unreadCount})
            </button>
          </div>

          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={markAllNotificationsRead}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150"
          >
            <CheckCheck className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
            Tandai Semua Dibaca
          </button>
        </div>

        {userNotifications.length === 0 ? (
          <EmptyState
            title="Tidak ada notifikasi"
            description={
              filterMode === 'UNREAD'
                ? 'Semua notifikasi Anda telah ditandai dibaca.'
                : 'Belum ada pemberitahuan untuk akun Anda.'
            }
            icon={<Bell className="h-5 w-5" />}
          />
        ) : (
          <div className="space-y-3">
            {userNotifications.map((n) => {
              const icon =
                n.type === 'maintenance_due' ? (
                  <Wrench className="h-5 w-5 text-amber-600" aria-hidden="true" />
                ) : n.type === 'new_report' ? (
                  <Bell className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                ) : (
                  <Clock className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                );

              return (
                <div
                  key={n.id}
                  className={cn(
                    'rounded-xl border p-4 shadow-card transition-colors duration-150 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
                    n.is_read
                      ? 'border-slate-200 bg-white'
                      : 'border-blue-200 bg-brand-tint/60'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => openNotificationTarget(n)}
                    className="flex flex-1 items-start gap-3 text-left"
                  >
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200">
                      {icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {n.title}
                        </p>
                        {!n.is_read ? (
                          <span className="rounded-md bg-brand-primary px-2 py-0.5 text-[10px] font-semibold text-white">
                            Belum Dibaca
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                            Dibaca
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {n.message}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                        {formatDateTimeId(n.created_at)} • Klik untuk membuka
                        halaman terkait
                      </p>
                    </div>
                  </button>

                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors duration-150"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Tandai Dibaca
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
};
