import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import NewsManagerClient from '@/components/forms/NewsManagerClient';

export const metadata: Metadata = {
  title: 'Kelola Berita - Admin BAAK UPY',
};

export default async function AdminNewsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const [newsList, categories] = await Promise.all([
    db.news.findMany({
      orderBy: { publishedAt: 'desc' },
      include: { author: true, category: true },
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
            Manajemen Berita & Liputan BAAK
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Publikasikan artikel kegiatan, sosialisasi akademik, dan liputan workshop UPY.
          </p>
        </div>

        <NewsManagerClient initialNews={newsList} categories={categories} />
      </main>
    </div>
  );
}
