import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { 
  AlertCircle, 
  Calendar, 
  ChevronRight, 
  Download
} from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Pengumuman Akademik - BAAK Universitas PGRI Yogyakarta',
  description: 'Arsip pengumuman resmi registrasi perkuliahan, jadwal KRS, yudisium, dan wisuda UPY.',
};

export const revalidate = 60;

export default async function PengumumanPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const announcements = await db.announcement.findMany({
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
    orderBy: [{ isImportant: 'desc' }, { publishedAt: 'desc' }],
    include: { category: true },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
            <span className="text-[#0B2545] font-semibold">Pengumuman</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
            Pengumuman Akademik BAAK
          </h1>
          <p className="text-xs md:text-sm text-slate-600 mt-1">
            Informasi resmi perihal jadwal registrasi, masa pengisian KRS, pendaftaran yudisium, dan ketentuan akademik UPY.
          </p>
        </div>

        <form method="GET" action="/informasi/pengumuman" className="flex items-center gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q || ''}
            placeholder="Cari pengumuman..."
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

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length > 0 ? (
          announcements.map((ann) => (
            <article
              key={ann.id}
              className={`p-5 border bg-white rounded-xs transition-colors ${
                ann.isImportant
                  ? 'border-amber-400 bg-amber-50/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                {ann.isImportant && (
                  <span className="bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded-xs text-[10px] flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Pengumuman Penting
                  </span>
                )}
                <span className="font-semibold text-amber-800">
                  {ann.category?.name || 'Akademik'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDateIndo(ann.publishedAt)}
                </span>
              </div>

              <h2 className="text-base md:text-lg font-bold text-slate-900 hover:text-[#0B2545] mb-2 leading-snug">
                <Link href={`/informasi/pengumuman/${ann.slug}`}>
                  {ann.title}
                </Link>
              </h2>

              <p className="text-xs md:text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
                {ann.summary}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <Link
                  href={`/informasi/pengumuman/${ann.slug}`}
                  className="font-bold text-[#0B2545] hover:text-amber-700 inline-flex items-center gap-1"
                >
                  Baca Selengkapnya <ChevronRight className="w-3.5 h-3.5" />
                </Link>
                {ann.attachmentUrl && (
                  <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                    <Download className="w-3 h-3" /> Berkas Lampiran
                  </span>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="p-8 text-center bg-white border border-slate-200 rounded-xs text-xs text-slate-500">
            Tidak ada pengumuman yang sesuai dengan pencarian Anda.
          </div>
        )}
      </div>
    </div>
  );
}
