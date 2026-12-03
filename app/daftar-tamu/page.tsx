import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import GuestBookClient from '@/components/guests/GuestBookClient';

export const metadata: Metadata = {
  title: 'Rating & Kepuasan Layanan - BAAK Universitas PGRI Yogyakarta',
  description:
    'Survei penilaian dan ulasan kepuasan mahasiswa terhadap layanan administrasi akademik Biro Administrasi Akademik (BAAK) Universitas PGRI Yogyakarta (UPY).',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DaftarTamuPage() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  // Fetch initial data
  const [initialGuests, totalToday, totalAll, ratingAggregate] = await Promise.all([
    db.guestVisit.findMany({
      orderBy: { visitDate: 'desc' },
      take: 50,
    }),
    db.guestVisit.count({
      where: { visitDate: { gte: startOfToday, lte: endOfToday } },
    }),
    db.guestVisit.count(),
    db.guestVisit.aggregate({
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  // Serialize dates for Client Component
  const formattedGuests = initialGuests.map((g: any) => ({
    ...g,
    rating: g.rating ?? 5,
    visitDate: g.visitDate.toISOString(),
    completedAt: g.completedAt ? g.completedAt.toISOString() : null,
    createdAt: g.createdAt.toISOString(),
  }));

  const avg = ratingAggregate._avg.rating;
  const avgRating = typeof avg === 'number' && !isNaN(avg) ? Number(avg.toFixed(1)) : 5.0;

  const stats = {
    totalToday,
    totalAll,
    avgRating,
    ratingCount: ratingAggregate._count.rating || 0,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-8">
      {/* Header & Breadcrumb formal khas portal UPY */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800 transition-colors">Beranda</Link> / <span className="text-[#0B2545] font-semibold">Rating Layanan</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Rating & Kepuasan Layanan BAAK
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1 max-w-3xl">
          Penilaian dan ulasan kepuasan mahasiswa terhadap pelayanan administrasi akademik Biro Administrasi Akademik (BAAK) Universitas PGRI Yogyakarta.
        </p>
      </div>

      {/* Client Interactive Component */}
      <GuestBookClient initialGuests={formattedGuests} initialStats={stats} />
    </div>
  );
}
