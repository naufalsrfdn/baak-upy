import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import AdminGuestBookClient from '@/components/admin/AdminGuestBookClient';
import { GuestStatus } from '@prisma/client';

export const metadata: Metadata = {
  title: 'Manajemen Rating & Kepuasan Layanan - Admin BAAK UPY',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminDaftarTamuPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const [
    guests,
    totalAll,
    totalToday,
    positiveCount,
    needEvalCount,
    ratingAggregate,
  ] = await Promise.all([
    db.guestVisit.findMany({
      orderBy: { visitDate: 'desc' },
      take: 100,
    }),
    db.guestVisit.count(),
    db.guestVisit.count({
      where: { visitDate: { gte: startOfToday, lte: endOfToday } },
    }),
    db.guestVisit.count({
      where: { rating: { gte: 4 } },
    }),
    db.guestVisit.count({
      where: { rating: { lte: 3 } },
    }),
    db.guestVisit.aggregate({
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  const formattedGuests = guests.map((g: any) => ({
    ...g,
    rating: g.rating ?? 5,
    visitDate: g.visitDate.toISOString(),
    completedAt: g.completedAt ? g.completedAt.toISOString() : null,
    createdAt: g.createdAt.toISOString(),
  }));

  const avg = ratingAggregate._avg.rating;
  const avgRating = typeof avg === 'number' && !isNaN(avg) ? Number(avg.toFixed(1)) : 5.0;

  const stats = {
    totalAll,
    totalToday,
    positiveCount,
    needEvalCount,
    avgRating,
    ratingCount: ratingAggregate._count.rating || 0,
  };

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-100 flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-6 md:p-8 space-y-6 md:h-screen md:overflow-y-auto">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl md:text-2xl font-bold text-[#0B2545]">
            Manajemen Rating & Kepuasan Layanan BAAK
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pemantauan indeks kepuasan, penilaian bintang, serta ulasan dan masukan mahasiswa terhadap layanan BAAK UPY.
          </p>
        </div>

        <AdminGuestBookClient
          initialGuests={formattedGuests}
          initialStats={stats}
          currentUserName={session.name}
        />
      </main>
    </div>
  );
}
