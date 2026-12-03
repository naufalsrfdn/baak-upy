import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import AdminCalendarImageClient from '@/components/admin/AdminCalendarImageClient';

export const metadata: Metadata = {
  title: 'Kelola Gambar Kalender Akademik - Admin BAAK UPY',
};

export const dynamic = 'force-dynamic';

export default async function AdminCalendarPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  // Fetch current calendar image settings
  const settings = await db.siteSetting.findMany({
    where: {
      key: {
        in: [
          'calendar_image_full',
          'calendar_image_ganjil',
          'calendar_image_genap',
          'calendar_pdf_url',
          'calendar_academic_year',
        ],
      },
    },
  });

  const settingsMap = settings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const initialSettings = {
    academicYear: settingsMap.calendar_academic_year || '2025/2026',
    imageFull: settingsMap.calendar_image_full || '/images/kalender/kalender-akademik-upy-2025-2026.svg',
    imageGanjil: settingsMap.calendar_image_ganjil || '/images/kalender/kalender-akademik-ganjil-2025-2026.svg',
    imageGenap: settingsMap.calendar_image_genap || '/images/kalender/kalender-akademik-genap-2025-2026.svg',
    pdfUrl: settingsMap.calendar_pdf_url || '/documents/kalender_akademik_upy_2025_2026.pdf',
  };

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Pengelolaan Gambar Kalender Akademik
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola poster gambar resmi kalender akademik UPY tanpa perlu mengisi agenda jadwal satu per satu.
          </p>
        </div>

        <AdminCalendarImageClient initialSettings={initialSettings} />
      </main>
    </div>
  );
}
