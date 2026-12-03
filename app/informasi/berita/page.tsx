import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { Calendar, User, ChevronRight } from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Berita & Kegiatan - BAAK Universitas PGRI Yogyakarta',
  description: 'Warta agenda, sosialisasi kurikulum, dan kegiatan terkini Biro Administrasi Akademik UPY.',
};

export const revalidate = 60;

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const newsList = await db.news.findMany({
    where: {
      isPublished: true,
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { summary: { contains: q } },
              { content: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { publishedAt: 'desc' },
    include: { author: true, category: true },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
            <span className="text-[#0B2545] font-semibold">Berita</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
            Berita & Agenda Kegiatan BAAK
          </h1>
          <p className="text-xs md:text-sm text-slate-600 mt-1">
            Liputan kegiatan akademik, sosialisasi tata kelola kurikulum, dan pengumuman kegiatan kampus.
          </p>
        </div>

        <form method="GET" action="/informasi/berita" className="flex items-center gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q || ''}
            placeholder="Cari berita kegiatan..."
            className="px-3 py-1.5 text-xs border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none w-64"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-[#0B2545] text-white text-xs font-semibold rounded-xs hover:bg-[#133E70]"
          >
            Cari
          </button>
        </form>
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {newsList.length > 0 ? (
          newsList.map((news) => (
            <article
              key={news.id}
              className="bg-white border border-slate-200 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between overflow-hidden"
            >
              <div>
                {news.coverImage && (
                  <Link href={`/informasi/berita/${news.slug}`} className="block relative h-44 w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={news.coverImage}
                      alt={news.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                )}
                <div className="p-5 pb-0">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
                    <span className="bg-slate-100 text-[#0B2545] font-semibold px-2 py-0.5 rounded-xs border border-slate-200">
                      {news.category?.name || 'Kegiatan'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {formatDateIndo(news.publishedAt)}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#0B2545] mb-2 leading-snug">
                    <Link href={`/informasi/berita/${news.slug}`} className="hover:underline">
                      {news.title}
                    </Link>
                  </h2>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                    {news.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5">
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px] flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {news.author?.name || 'Humas BAAK'}
                  </span>
                  <Link
                    href={`/informasi/berita/${news.slug}`}
                    className="font-bold text-[#0B2545] hover:text-amber-700 flex items-center gap-1"
                  >
                    Baca Rincian <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="col-span-full p-8 text-center bg-white border border-slate-200 rounded-xs text-xs text-slate-500">
            Tidak ada berita yang sesuai dengan kata kunci pencarian Anda.
          </div>
        )}
      </div>
    </div>
  );
}
