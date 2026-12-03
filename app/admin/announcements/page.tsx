import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import AnnouncementManagerClient from '@/components/forms/AnnouncementManagerClient';

export const metadata: Metadata = {
  title: 'Kelola Pengumuman - Admin BAAK UPY',
};

export default async function AdminAnnouncementsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const [announcements, categories] = await Promise.all([
    db.announcement.findMany({
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    }),
    db.category.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Manajemen Pengumuman Akademik
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Publikasikan pengumuman jadwal KRS, yudisium, masa pembayaran registrasi, atau pengumuman darurat.
          </p>
        </div>

        <AnnouncementManagerClient
          initialAnnouncements={announcements}
          categories={categories}
        />
      </main>
    </div>
  );
}
