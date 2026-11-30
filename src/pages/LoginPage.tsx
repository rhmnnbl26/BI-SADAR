import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/cn';

export const LoginPage: React.FC = () => {
  const { demoUsers, loginAs, routeGuardNotice } = useApp();
  const [selectedUserId, setSelectedUserId] = useState<string>(demoUsers[0].id);

  const selectedUser = demoUsers.find((u) => u.id === selectedUserId) ?? demoUsers[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAs(selectedUser.id);
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-4xl grid gap-6 lg:grid-cols-12 items-stretch">
        {/* Left Identity Panel */}
        <div className="lg:col-span-5 rounded-xl bg-brand-navy p-7 text-white shadow-elevated flex flex-col justify-between">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 border border-white/15 mb-6">
              <Building2 className="h-5 w-5 text-blue-200" aria-hidden="true" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
              KPwBI Cirebon
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight">
              BI SADAR
            </h1>
            <p className="mt-2.5 text-sm text-blue-100 leading-relaxed">
              Sistem Informasi Pengelolaan Aset dan Pelaporan Kerusakan
              Kantor Perwakilan Bank Indonesia Cirebon.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 rounded-lg bg-brand-navy-dark/70 border border-white/10 p-4 text-xs leading-relaxed text-blue-100">
            <p className="font-semibold text-white">Cakupan Layanan Sistem</p>
            <ul className="space-y-1.5">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                <span>Inventarisasi aset kantor &amp; rumah dinas</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                <span>Pelaporan kerusakan &amp; pemindaian QR Code</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                <span>Penjadwalan &amp; monitoring maintenance</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden="true" />
                <span>Ekspor rekap laporan PDF</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Login Selection Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card flex flex-col justify-between"
        >
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Masuk ke Sistem
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pilih profil pengguna terdaftar untuk memulai sesi kerja Anda.
            </p>

            {routeGuardNotice && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-brand-navy"
              >
                {routeGuardNotice}
              </div>
            )}

            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Pilih akun pengguna">
              {demoUsers.map((user) => {
                const isSelected = user.id === selectedUserId;
                const isAdmin = user.role === 'admin';
                return (
                  <button
                    key={user.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedUserId(user.id)}
                    className={cn(
                      'w-full rounded-lg border p-4 text-left transition-colors duration-150 flex items-start gap-3.5',
                      isSelected
                        ? 'border-brand-primary bg-brand-tint ring-2 ring-brand-primary/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                        isAdmin
                          ? 'bg-brand-navy text-white'
                          : 'bg-brand-primary text-white'
                      )}
                    >
                      {isAdmin ? (
                        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <User className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {user.display_name}
                        </span>
                        <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {user.jabatan}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-600">
                        {user.unit} • {user.email}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {isAdmin
                          ? 'Akses penuh manajemen aset, tindak lanjut laporan kerusakan, Temuan Internal, maintenance, dan ekspor PDF.'
                          : 'Akses daftar aset, pemindaian QR Code, pelaporan kerusakan dengan lampiran foto, dan pantau Laporan Saya.'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-slate-500">
              Masuk sebagai:{' '}
              <span className="font-semibold text-slate-900">
                {selectedUser.display_name}
              </span>
            </p>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-navy-dark transition-colors duration-150"
            >
              Masuk ke Sistem
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
