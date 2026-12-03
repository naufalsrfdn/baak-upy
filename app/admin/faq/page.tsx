import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import FaqManagerClient from '@/components/forms/FaqManagerClient';

export const metadata: Metadata = {
  title: 'Kelola Tanya Jawab (FAQ) - Admin BAAK UPY',
};

export default async function AdminFaqPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const faqs = await db.fAQ.findMany({
    orderBy: { orderIndex: 'asc' },
  });

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Manajemen Tanya Jawab (FAQ)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar pertanyaan dan jawaban resmi seputar pelayanan akademik BAAK UPY.
          </p>
        </div>

        <FaqManagerClient initialFaqs={faqs} />
      </main>
    </div>
  );
}
