import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { TargetGroup } from '@prisma/client';
import { Download, FileText, BookOpen, ExternalLink, Search } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pusat Unduhan & Formulir Resmi - BAAK Universitas PGRI Yogyakarta',
  description: 'Unduh seluruh formulir resmi, buku pedoman, kalender akademik, dan dokumen akreditasi Universitas PGRI Yogyakarta.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sasaran?: string }>;
}) {
  const { q, sasaran } = await searchParams;
  const query = q?.trim() || '';

  const [forms, documents] = await Promise.all([
    db.form.findMany({
      where: {
        isPublished: true,
        ...(query
          ? {
              OR: [
                { title: { contains: query } },
                { code: { contains: query } },
                { description: { contains: query } },
              ],
            }
          : {}),
        ...(sasaran && sasaran !== 'semua'
          ? { targetAudience: sasaran as TargetGroup }
          : {}),
      },
      orderBy: { code: 'asc' },
      include: { service: true },
    }),
    db.document.findMany({
      where: {
        isPublished: true,
        ...(query
          ? {
              OR: [
                { title: { contains: query } },
                { category: { contains: query } },
                { description: { contains: query } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const audienceFilters = [
    { label: 'Semua', value: 'semua' },
    { label: 'Mahasiswa', value: 'MAHASISWA' },
    { label: 'Alumni', value: 'ALUMNI' },
    { label: 'Dosen', value: 'DOSEN' },
    { label: 'Umum', value: 'UMUM' },
  ];

  const buildFilterHref = (aud: string) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (aud !== 'semua') params.set('sasaran', aud);
    const qs = params.toString();
    return qs ? `/download?${qs}` : '/download';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
            <span className="text-[#0B2545] font-semibold">Download</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
            Pusat Unduhan Formulir &amp; Dokumen BAAK
          </h1>
          <p className="text-xs md:text-sm text-slate-600 mt-1">
            Akses satu pintu untuk seluruh formulir permohonan administrasi akademik, buku pedoman, kalender, dan dokumen resmi BAAK UPY.
          </p>
        </div>

        <form method="GET" action="/download" className="flex items-center gap-2 w-full md:w-auto">
          {sasaran && sasaran !== 'semua' && (
            <input type="hidden" name="sasaran" value={sasaran} />
          )}
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Cari kode atau nama berkas..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-[#0B2545] text-white text-xs font-semibold rounded-xs hover:bg-[#133E70] shrink-0"
          >
            Cari
          </button>
        </form>
      </div>

      {/* Bagian 1: Formulir Resmi */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#0B2545] pb-2.5">
          <h2 className="text-lg font-bold text-[#0B2545] flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-600" />
            <span>Formulir Resmi BAAK ({forms.length})</span>
          </h2>

          {/* Filter Sasaran seragam 1 baris */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {audienceFilters.map((aud) => {
              const isActive = (!sasaran && aud.value === 'semua') || sasaran === aud.value;
              return (
                <Link
                  key={aud.value}
                  href={buildFilterHref(aud.value)}
                  className={`px-2.5 py-1 rounded-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0B2545] text-white border border-[#0B2545]'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {aud.label}
                </Link>
              );
            })}
          </div>
        </div>

        {forms.length === 0 ? (
          <div className="bg-white border border-slate-200 p-8 rounded-xs text-center text-xs text-slate-500">
            Tidak ada formulir resmi yang sesuai dengan pencarian atau filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {forms.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 p-4 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                    <span className="font-mono font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-xs">
                      {item.code || 'FORM'}
                    </span>
                    <span className="font-semibold text-slate-600">{item.targetAudience}</span>
                  </div>
                  <h3 className="font-bold text-xs md:text-sm text-[#0B2545] mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mb-2.5">
                    {item.description}
                  </p>
                  {item.service && (
                    <div className="text-[10px] text-slate-500 mb-3">
                      Layanan:{' '}
                      <Link
                        href={`/layanan/${item.service.slug}`}
                        className="font-semibold text-[#0B2545] hover:text-amber-700 underline underline-offset-2"
                      >
                        {item.service.title}
                      </Link>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={item.fileUrl || item.externalUrl || '#'}
                    download
                    className="flex-1 text-center py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Unduh PDF
                  </a>
                  {item.externalUrl && (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-500 hover:text-[#0B2545] border border-slate-300 rounded-xs bg-slate-50"
                      title="Buka sumber Google Sites BAAK Box"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bagian 2: Pedoman, Kalender & Dokumen Akademik */}
      <section className="space-y-4">
        <div className="border-b-2 border-[#0B2545] pb-2">
          <h2 className="text-lg font-bold text-[#0B2545] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-600" />
            <span>Pedoman, Kalender &amp; Dokumen Akademik Lainnya ({documents.length})</span>
          </h2>
        </div>

        {documents.length === 0 ? (
          <div className="bg-white border border-slate-200 p-8 rounded-xs text-center text-xs text-slate-500">
            Tidak ada dokumen akademik yang sesuai dengan pencarian.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 p-4 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                    <span className="font-bold text-[#0B2545] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-xs">
                      {doc.category}
                    </span>
                    {doc.fileSize && <span className="font-mono">{doc.fileSize}</span>}
                  </div>
                  <h3 className="font-bold text-xs md:text-sm text-[#0B2545] mb-1 leading-snug">
                    {doc.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mb-3">
                    {doc.description || 'Dokumen resmi BAAK Universitas PGRI Yogyakarta.'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <a
                    href={doc.fileUrl}
                    download
                    className="w-full text-center py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Unduh Berkas
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
