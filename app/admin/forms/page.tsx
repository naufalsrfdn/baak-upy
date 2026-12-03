import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import FormManagerClient from '@/components/forms/FormManagerClient';

export const metadata: Metadata = {
  title: 'Kelola Formulir & Dokumen - Admin BAAK UPY',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminFormsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const [forms, services, documents] = await Promise.all([
    db.form.findMany({
      orderBy: { code: 'asc' },
      include: { service: true },
    }),
    db.service.findMany({
      orderBy: { title: 'asc' },
    }),
    db.document.findMany({
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Manajemen Formulir & Dokumen Akademik
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola formulir permohonan layanan akademik BAAK serta pedoman akademik, kalender, dan dokumen akreditasi resmi.
          </p>
        </div>

        <FormManagerClient
          initialForms={forms}
          services={services}
          initialDocuments={documents}
        />
      </main>
    </div>
  );
}
