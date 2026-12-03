import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import SettingsManagerClient from '@/components/forms/SettingsManagerClient';

export const metadata: Metadata = {
  title: 'Pengaturan Portal - Admin BAAK UPY',
};

export default async function AdminSettingsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const settings = await db.siteSetting.findMany({
    where: {
      NOT: {
        key: {
          startsWith: 'calendar_',
        },
      },
    },
    orderBy: { key: 'asc' },
  });

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Pengaturan Profil & Sistem BAAK
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Konfigurasi jam layanan, kontak resmi, alamat kantor, serta tautan portal eksternal UPY.
          </p>
        </div>

        <SettingsManagerClient initialSettings={settings} />
      </main>
    </div>
  );
}
