import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import MabaAlumniManagerClient from '@/components/forms/MabaAlumniManagerClient';

export const metadata: Metadata = {
  title: 'Kelola Pojok Maba & Alumni - Admin BAAK UPY',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminMabaAlumniPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const [mabaContents, alumniContents] = await Promise.all([
    db.mabaContent.findMany({
      orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
    }),
    db.alumniContent.findMany({
      orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
    }),
  ]);

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Manajemen Pojok Mahasiswa Baru &amp; Alumni
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola panduan, glosarium, dan informasi khusus Mahasiswa Baru (Maba) serta Alumni Universitas PGRI Yogyakarta.
          </p>
        </div>

        <MabaAlumniManagerClient
          initialMaba={mabaContents}
          initialAlumni={alumniContents}
        />
      </main>
    </div>
  );
}
