import React, { useState } from 'react';
import {
  Bell,
  Box,
  ChevronDown,
  ClipboardList,
  FileSpreadsheet,
  FileWarning,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  ShieldCheck,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppRoute } from '../../types/domain';
import { cn } from '../../utils/cn';

interface NavGroup {
  label: string;
  items: {
    id: string;
    label: string;
    icon: React.ReactNode;
    route: AppRoute;
    activePages: string[];
    badgeCount?: number;
  }[];
}

export const AppShell: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const {
    currentUser,
    demoUsers,
    route,
    routeGuardNotice,
    clearRouteGuardNotice,
    notifications,
    reports,
    navigate,
    loginAs,
    logout,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const unreadCount = notifications.filter(
    (n) => n.recipient_id === currentUser.id && !n.is_read
  ).length;

  const openReportsCount = reports.filter(
    (r) => r.status === 'Baru' || r.status === 'Dalam Penanganan'
  ).length;

  const navGroups: NavGroup[] =
    currentUser.role === 'admin'
      ? [
          {
            label: 'Ringkasan',
            items: [
              {
                id: 'dashboard',
                label: 'Dashboard',
                icon: <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'dashboard' },
                activePages: ['dashboard'],
              },
            ],
          },
          {
            label: 'Inventaris Aset',
            items: [
              {
                id: 'assets',
                label: 'Daftar Aset',
                icon: <Box className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'assets' },
                activePages: ['assets', 'asset-detail', 'asset-form'],
              },
              {
                id: 'scan-qr',
                label: 'Scan QR Code',
                icon: <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'scan-qr' },
                activePages: ['scan-qr'],
              },
            ],
          },
          {
            label: 'Pelaporan',
            items: [
              {
                id: 'reports',
                label: 'Laporan Kerusakan',
                icon: <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'reports' },
                activePages: ['reports', 'report-detail'],
                badgeCount: openReportsCount,
              },
              {
                id: 'findings',
                label: 'Temuan Internal',
                icon: <FileWarning className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'findings' },
                activePages: ['findings', 'finding-detail'],
              },
            ],
          },
          {
            label: 'Pemeliharaan & Laporan',
            items: [
              {
                id: 'maintenance',
                label: 'Maintenance',
                icon: <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'maintenance' },
                activePages: ['maintenance', 'maintenance-detail'],
              },
              {
                id: 'notifications',
                label: 'Notifikasi',
                icon: <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'notifications' },
                activePages: ['notifications'],
                badgeCount: unreadCount,
              },
              {
                id: 'export-pdf',
                label: 'Ekspor PDF',
                icon: <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'export-pdf' },
                activePages: ['export-pdf'],
              },
            ],
          },
        ]
      : [
          {
            label: 'Ringkasan',
            items: [
              {
                id: 'dashboard',
                label: 'Dashboard',
                icon: <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'dashboard' },
                activePages: ['dashboard'],
              },
            ],
          },
          {
            label: 'Inventaris Aset',
            items: [
              {
                id: 'assets',
                label: 'Daftar Aset',
                icon: <Box className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'assets' },
                activePages: ['assets', 'asset-detail', 'report-create'],
              },
              {
                id: 'scan-qr',
                label: 'Scan QR Code',
                icon: <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'scan-qr' },
                activePages: ['scan-qr'],
              },
            ],
          },
          {
            label: 'Pelaporan',
            items: [
              {
                id: 'my-reports',
                label: 'Laporan Saya',
                icon: <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'my-reports' },
                activePages: ['my-reports', 'report-detail'],
              },
              {
                id: 'notifications',
                label: 'Notifikasi',
                icon: <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />,
                route: { page: 'notifications' },
                activePages: ['notifications'],
                badgeCount: unreadCount,
              },
            ],
          },
        ];

  const handleNavClick = (nextRoute: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(nextRoute);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <button
          type="button"
          onClick={() => handleNavClick({ page: 'dashboard' })}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-navy text-white font-bold text-xs tracking-wide">
            BI
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900">
              BI SADAR
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              KPwBI Cirebon
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="mx-3 mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-navy text-white">
            {currentUser.role === 'admin' ? (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <User className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">
              {currentUser.display_name}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500">
              {currentUser.jabatan}
            </p>
          </div>
        </div>
      </div>

      <nav aria-label="Menu Utama" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const isActive = item.activePages.includes(route.page);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.route)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex w-full min-h-[40px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
                        isActive
                          ? 'bg-brand-navy text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badgeCount === 'number' &&
                        item.badgeCount > 0 && (
                          <span
                            className={cn(
                              'ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-rose-600 text-white'
                            )}
                          >
                            {item.badgeCount}
                          </span>
                        )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors duration-150"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 no-print">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 sm:px-6 no-print">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-slate-500">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate({ page: 'notifications' })}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150"
                aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ''}`}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors duration-150"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-navy text-[10px] font-bold text-white">
                    {currentUser.display_name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[130px] truncate">
                    {currentUser.display_name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-elevated"
                    >
                      <div className="border-b border-slate-100 px-3 py-2 mb-1">
                        <p className="text-xs font-semibold text-slate-900">
                          {currentUser.display_name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {currentUser.unit}
                        </p>
                      </div>
                      <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Beralih Akun
                      </p>
                      {demoUsers.map((u) => {
                        const active = u.id === currentUser.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              loginAs(u.id);
                            }}
                            className={cn(
                              'flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors duration-150',
                              active
                                ? 'bg-brand-tint text-brand-navy'
                                : 'hover:bg-slate-50 text-slate-700'
                            )}
                          >
                            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                              {u.role === 'admin' ? (
                                <ShieldCheck className="h-3.5 w-3.5 text-brand-navy" aria-hidden="true" />
                              ) : (
                                <User className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold">
                                {u.display_name}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {u.jabatan} • {u.email}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                      <div className="mt-1 border-t border-slate-100 pt-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            logout();
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors duration-150"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          Keluar ke Halaman Masuk
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {routeGuardNotice && (
          <div
            role="alert"
            className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-brand-navy sm:mx-6 no-print"
          >
            <span>{routeGuardNotice}</span>
            <button
              type="button"
              onClick={clearRouteGuardNotice}
              className="rounded-md p-1 text-brand-navy hover:bg-blue-100"
              aria-label="Tutup pemberitahuan"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <main className="flex-1 p-4 pb-24 sm:p-6 lg:pb-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>

        {/* Mobile Bottom Quick Bar */}
        <nav
          aria-label="Navigasi Cepat"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden no-print"
        >
          <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
            <button
              type="button"
              onClick={() => navigate({ page: 'dashboard' })}
              className={cn(
                'flex min-h-[44px] flex-col items-center justify-center rounded-lg py-1 text-[11px] font-medium',
                route.page === 'dashboard'
                  ? 'text-brand-navy bg-brand-tint font-semibold'
                  : 'text-slate-500'
              )}
            >
              <LayoutDashboard className="h-4 w-4 mb-0.5" aria-hidden="true" />
              Beranda
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'assets' })}
              className={cn(
                'flex min-h-[44px] flex-col items-center justify-center rounded-lg py-1 text-[11px] font-medium',
                route.page === 'assets' || route.page === 'asset-detail'
                  ? 'text-brand-navy bg-brand-tint font-semibold'
                  : 'text-slate-500'
              )}
            >
              <Box className="h-4 w-4 mb-0.5" aria-hidden="true" />
              Aset
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'scan-qr' })}
              className={cn(
                'flex min-h-[44px] flex-col items-center justify-center rounded-lg py-1 text-[11px] font-medium',
                route.page === 'scan-qr'
                  ? 'text-brand-navy bg-brand-tint font-semibold'
                  : 'text-slate-500'
              )}
            >
              <QrCode className="h-4 w-4 mb-0.5" aria-hidden="true" />
              Scan QR
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(
                  currentUser.role === 'admin'
                    ? { page: 'reports' }
                    : { page: 'my-reports' }
                )
              }
              className={cn(
                'flex min-h-[44px] flex-col items-center justify-center rounded-lg py-1 text-[11px] font-medium',
                route.page === 'reports' ||
                  route.page === 'my-reports' ||
                  route.page === 'report-detail'
                  ? 'text-brand-navy bg-brand-tint font-semibold'
                  : 'text-slate-500'
              )}
            >
              <ClipboardList className="h-4 w-4 mb-0.5" aria-hidden="true" />
              Laporan
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};
