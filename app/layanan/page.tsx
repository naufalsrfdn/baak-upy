import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { 
  FileText, 
  ChevronRight, 
  Filter
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Katalog Layanan Akademik - BAAK Universitas PGRI Yogyakarta',
  description: 'Daftar lengkap layanan administrasi akademik, persyaratan, prosedur pengajuan, dan formulir resmi di BAAK UPY.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function LayananPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;

  const services = await db.service.findMany({
    where: {
      isPublished: true,
      ...(kategori && kategori !== 'semua' ? { category: kategori } : {}),
    },
    orderBy: { createdAt: 'asc' },
    include: {
      _count: {
        select: { requirements: true, procedures: true, forms: true },
      },
    },
  });

  const categories = [
    { label: 'Semua Layanan', value: 'semua' },
    { label: 'Mahasiswa', value: 'Mahasiswa' },
    { label: 'Alumni', value: 'Alumni' },
    { label: 'Data Akademik', value: 'Data Akademik' },
    { label: 'Wisuda', value: 'Wisuda' },
    { label: 'Umum', value: 'Umum' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Header & Breadcrumb */}
      <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">Beranda</Link> / <span className="text-[#0B2545] font-semibold">Layanan</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
            Katalog Layanan Akademik BAAK
          </h1>
          <p className="text-xs md:text-sm text-slate-600 mt-1">
            Temukan informasi prosedur, persyaratan berkas, dan formulir pengajuan administrasi akademik kampus.
          </p>
        </div>

        {/* Quick action: Pusat Unduhan & Formulir */}
        <Link
          href="/download"
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-[#0B2545] font-bold text-xs rounded-xs shadow-xs transition-colors shrink-0"
        >
          <FileText className="w-4 h-4" />
          Unduh Formulir Resmi
        </Link>
      </div>

      {/* Filter Kategori */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 text-xs">
        <span className="font-semibold text-slate-600 flex items-center gap-1 shrink-0 mr-1">
          <Filter className="w-3.5 h-3.5" /> Kategori:
        </span>
        {categories.map((cat) => {
          const isActive = (!kategori && cat.value === 'semua') || kategori === cat.value;
          return (
            <Link
              key={cat.value}
              href={cat.value === 'semua' ? '/layanan' : `/layanan?kategori=${encodeURIComponent(cat.value)}`}
              className={`px-3 py-1.5 rounded-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#0B2545] text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </Link>
          );
        })}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="bg-white border border-slate-200 p-5 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="bg-slate-100 text-[#0B2545] font-medium px-2 py-0.5 rounded-xs border border-slate-200">
                  {svc.category}
                </span>
                <span className="text-[11px] font-semibold text-amber-700">
                  {svc.targetGroup}
                </span>
              </div>

              <h2 className="text-base font-bold text-[#0B2545] mb-2 leading-snug">
                <Link href={`/layanan/${svc.slug}`} className="hover:underline">
                  {svc.title}
                </Link>
              </h2>

              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                {svc.summary}
              </p>

              <div className="space-y-1.5 text-[11px] text-slate-500 border-t border-slate-100 pt-3 mb-4">
                <div className="flex items-center justify-between">
                  <span>Waktu Pengerjaan:</span>
                  <span className="font-semibold text-slate-800">{svc.processingTime || '1-3 Hari Kerja'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Biaya Administrasi:</span>
                  <span className="font-semibold text-slate-800">{svc.cost || 'Gratis'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Kelengkapan Berkas:</span>
                  <span className="font-medium text-amber-700">
                    {svc._count.requirements} Syarat • {svc._count.procedures} Tahap
                  </span>
                </div>
              </div>
            </div>

            <Link
              href={`/layanan/${svc.slug}`}
              className="w-full text-center py-2 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-[#0B2545] text-xs font-bold rounded-xs border border-slate-300 transition-colors flex items-center justify-center gap-1"
            >
              Lihat Syarat & Prosedur Lengkap
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
