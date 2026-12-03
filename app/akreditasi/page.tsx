import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { Download, ShieldCheck, Filter } from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Akreditasi Institusi & Program Studi - BAAK Universitas PGRI Yogyakarta',
  description: 'Daftar status dan peringkat akreditasi BAN-PT & LAM untuk Universitas PGRI Yogyakarta serta seluruh program studi.',
};

export const revalidate = 60;

export default async function AkreditasiPage({
  searchParams,
}: {
  searchParams: Promise<{ fakultas?: string }>;
}) {
  const { fakultas } = await searchParams;

  const [institusi, prodiList, allFacultiesRaw] = await Promise.all([
    db.accreditation.findFirst({
      where: { level: 'UNIVERSITAS', isPublished: true },
    }),
    db.accreditation.findMany({
      where: {
        level: 'PRODI',
        isPublished: true,
        ...(fakultas && fakultas !== 'semua' ? { faculty: fakultas } : {}),
      },
      orderBy: [{ faculty: 'asc' }, { studyProgram: 'asc' }],
    }),
    db.accreditation.findMany({
      where: { level: 'PRODI', isPublished: true },
      select: { faculty: true },
      distinct: ['faculty'],
    }),
  ]);

  const facultyFullNameMap: Record<string, string> = {
    FKIP: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    FST: 'Fakultas Sains dan Teknologi (FST)',
    FBH: 'Fakultas Bisnis dan Hukum (FBH)',
    FEB: 'Fakultas Ekonomi dan Bisnis (FEB)',
    FP: 'Fakultas Pertanian (FP)',
    FIKS: 'Fakultas Ilmu Kesehatan (FIKS)',
    PASCASARJANA: 'Program Pascasarjana',
  };

  const distinctFaculties = Array.from(
    new Set(
      allFacultiesRaw
        .map((r) => r.faculty?.trim())
        .filter((f): f is string => Boolean(f))
    )
  );

  const faculties = [
    { label: 'Semua', title: 'Semua Fakultas', value: 'semua' },
    ...(distinctFaculties.length > 0
      ? distinctFaculties.map((f) => ({
          label: f === 'PASCASARJANA' ? 'Pascasarjana' : f,
          title: facultyFullNameMap[f] || f,
          value: f,
        }))
      : [
          { label: 'FKIP', title: facultyFullNameMap.FKIP, value: 'FKIP' },
          { label: 'FST', title: facultyFullNameMap.FST, value: 'FST' },
          { label: 'FBH', title: facultyFullNameMap.FBH, value: 'FBH' },
          { label: 'FP', title: facultyFullNameMap.FP, value: 'FP' },
        ]),
  ];

  const formatGrade = (grade: string) => grade.replace(/_/g, ' ');

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
          <span className="text-[#0B2545] font-semibold">Akreditasi</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Status &amp; Sertifikat Akreditasi
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          Informasi resmi peringkat akreditasi institusi dan program studi di Universitas PGRI Yogyakarta oleh BAN-PT dan Lembaga Akreditasi Mandiri (LAM).
        </p>
      </div>

      {/* Akreditasi Institusi Highlight Box */}
      {institusi && (
        <section className="bg-white border-2 border-[#0B2545] p-6 md:p-8 rounded-xs shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-900 border border-amber-500/40 rounded-xs text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                Akreditasi Perguruan Tinggi (Institusi)
              </div>
              <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0B2545]">
                {institusi.studyProgram}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-700 pt-1">
                <div>
                  <span className="text-slate-500 text-[11px] block">Peringkat Akreditasi:</span>
                  <strong className="text-sm font-bold text-amber-700">{formatGrade(institusi.grade)}</strong>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Nomor SK BAN-PT:</span>
                  <strong className="font-semibold text-slate-800 break-all">{institusi.skNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Masa Berlaku Hingga:</span>
                  <strong className="font-semibold text-slate-800">{formatDateIndo(institusi.validUntil)}</strong>
                </div>
              </div>
            </div>

            <a
              href={institusi.certificateUrl || '#'}
              download
              className="shrink-0 px-4 py-2.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <Download className="w-4 h-4" />
              Unduh Sertifikat Akreditasi UPY
            </a>
          </div>
        </section>
      )}

      {/* Akreditasi Program Studi Section */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-[#0B2545]">
            Akreditasi Program Studi (S1, S2, Profesi)
          </h2>

          {/* Filter Fakultas (Singkatan seragam, rapi 1 baris di HP & Desktop) */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-slate-500 mr-1 shrink-0 hidden sm:flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            {faculties.map((f) => {
              const isActive = (!fakultas && f.value === 'semua') || fakultas === f.value;
              return (
                <Link
                  key={f.value}
                  href={f.value === 'semua' ? '/akreditasi' : `/akreditasi?fakultas=${f.value}`}
                  title={f.title}
                  className={`px-3 py-1.5 rounded-xs font-bold tracking-wide transition-colors ${
                    isActive
                      ? 'bg-[#0B2545] text-white border border-[#0B2545]'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  {f.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Responsive Card Grid seperti menu Download (Tanpa geser horizontal) */}
        {prodiList.length === 0 ? (
          <div className="bg-white border border-slate-200 p-8 rounded-xs text-center text-xs text-slate-500">
            Belum ada data akreditasi program studi untuk filter ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prodiList.map((prodi) => (
              <div
                key={prodi.id}
                className="bg-white border border-slate-200 p-4 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between shadow-2xs"
              >
                <div>
                  {/* Top Meta: Fakultas, Jenjang, Peringkat */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-[10px] text-[#0B2545] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-xs">
                        {prodi.faculty || '-'}
                      </span>
                      <span className="font-semibold text-[10px] text-slate-600 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-xs">
                        {prodi.degree || 'S1'}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-xs ${
                        prodi.grade === 'UNGGUL' || prodi.grade === 'A'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {formatGrade(prodi.grade)}
                    </span>
                  </div>

                  {/* Nama Program Studi */}
                  <h3 className="font-bold text-sm text-[#0B2545] mb-2.5 leading-snug">
                    {prodi.studyProgram}
                  </h3>

                  {/* Detail SK & Masa Berlaku */}
                  <div className="space-y-1 text-[11px] text-slate-600 mb-3 pt-2 border-t border-slate-100">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-400 shrink-0">No. SK:</span>
                      <span className="font-mono text-slate-700 text-right break-all">
                        {prodi.skNumber}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 shrink-0">Berlaku s.d.:</span>
                      <span className="font-semibold text-slate-700">
                        {formatDateIndo(prodi.validUntil)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tombol Unduh Sertifikat */}
                <div className="pt-2 border-t border-slate-100">
                  {prodi.certificateUrl ? (
                    <a
                      href={prodi.certificateUrl}
                      download
                      className="w-full text-center py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1.5"
                      title="Unduh Salinan Sertifikat Akreditasi"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Unduh Sertifikat
                    </a>
                  ) : (
                    <span className="block w-full text-center py-1.5 bg-slate-100 text-slate-400 text-xs font-medium rounded-xs">
                      Sertifikat Belum Tersedia
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
