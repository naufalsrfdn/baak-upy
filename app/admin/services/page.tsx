import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import ServiceManagerClient from '@/components/forms/ServiceManagerClient';

export const metadata: Metadata = {
  title: 'Kelola Layanan Akademik - Admin BAAK UPY',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminServicesPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const [services, allForms] = await Promise.all([
    db.service.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        requirements: { orderBy: { orderIndex: 'asc' } },
        procedures: { orderBy: { stepNumber: 'asc' } },
        forms: { orderBy: { code: 'asc' } },
      },
    }),
    db.form.findMany({
      orderBy: { code: 'asc' },
      select: {
        id: true,
        code: true,
        title: true,
        targetAudience: true,
        fileUrl: true,
        serviceId: true,
        service: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    }),
  ]);

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Manajemen Layanan Akademik
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tambah, sunting persyaratan, prosedur pengajuan, formulir terkait, atau hapus layanan akademik BAAK.
          </p>
        </div>

        <ServiceManagerClient initialServices={services} initialForms={allForms} />
      </main>
    </div>
  );
}
