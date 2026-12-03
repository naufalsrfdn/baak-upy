import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { BookOpen, Download } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pedoman Akademik - BAAK Universitas PGRI Yogyakarta',
  description: 'Buku pedoman penyelenggaraan pendidikan program sarjana dan magister Universitas PGRI Yogyakarta.',
};

export const revalidate = 60;

export default async function PedomanAkademikPage() {
  const documents = await db.document.findMany({
    where: { category: 'Pedoman', isPublished: true },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
          <Link href="/informasi/pengumuman" className="hover:text-slate-800">Informasi</Link> /{' '}
          <span className="text-[#0B2545] font-semibold">Pedoman Akademik</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Pedoman Akademik Universitas
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          Buku panduan kurikulum, peraturan tata tertib studi, sistem kredit semester (SKS), dan evaluasi kelulusan UPY.
        </p>
      </div>

      {/* Guidelines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="bg-white border border-slate-200 p-6 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-full bg-slate-100 text-[#0B2545] flex items-center justify-center mb-3">
                <BookOpen className="w-5 h-5 text-amber-600" />
              </div>

              <h2 className="text-base font-bold text-[#0B2545] mb-2 leading-snug">
                {doc.title}
              </h2>

              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {doc.description || 'Pedoman resmi penyelenggaraan akademik bagi mahasiswa Universitas PGRI Yogyakarta.'}
              </p>

              <div className="text-[11px] text-slate-500 space-y-1 mb-4">
                <div>Format: <strong>PDF Dokumen Resmi</strong></div>
              </div>
            </div>

            <a
              href={doc.fileUrl || '#'}
              download
              className="w-full text-center py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh Buku Pedoman
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
