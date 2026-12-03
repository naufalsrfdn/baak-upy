import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import db from '@/lib/db/prisma';
import { 
  BookOpen, 
  ExternalLink,
  Download
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pojok Mahasiswa Baru (Maba) - BAAK Universitas PGRI Yogyakarta',
  description: 'Pusat panduan penting mahasiswa baru UPY: registrasi, alur pengisian KRS, kamus istilah akademik, dan syarat kelulusan cumlaude.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PojokMabaPage() {
  const [contents, calendarSettings] = await Promise.all([
    db.mabaContent.findMany({
      where: { isPublished: true },
      orderBy: { orderIndex: 'asc' },
    }),
    db.siteSetting.findMany({
      where: {
        key: {
          in: ['calendar_academic_year', 'calendar_pdf_url', 'calendar_image_full'],
        },
      },
    }),
  ]);

  const calendarMap = calendarSettings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const calendarYear = calendarMap.calendar_academic_year || '2025/2026';
  const calendarDownloadUrl =
    calendarMap.calendar_pdf_url ||
    calendarMap.calendar_image_full ||
    '/documents/kalender_akademik_upy_2025_2026.pdf';

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
          <span className="text-[#0B2545] font-semibold">Pojok Mahasiswa Baru</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Pojok Mahasiswa Baru (Maba) UPY
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          Panduan komprehensif bagi mahasiswa baru dalam memulai perjalanan akademik di Universitas PGRI Yogyakarta.
        </p>
      </div>

      {/* Hero Announcement Box for Freshmen */}
      <div className="bg-[#0B2545] text-white p-6 md:p-8 rounded-xs border-l-4 border-amber-500 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <BookOpen className="w-4 h-4" /> Selamat Datang di Kampus UPY
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-bold text-white">
            Mengawali Perkuliahan dengan Tertib Administrasi
          </h2>
          <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
            Sebagai mahasiswa baru, pemahaman mengenai tata cara registrasi, fungsi Dosen Pembimbing Akademik (DPA), dan pengisian Kartu Rencana Studi (KRS) sangat krusial agar kegiatan perkuliahan Anda berjalan lancar hingga kelulusan tepat waktu.
          </p>
        </div>
        <div className="md:col-span-4 hidden md:block">
          <div className="relative h-40 w-full rounded-xs overflow-hidden border border-slate-700">
            <Image
              src="/images/mahasiswa-upy-2026.jpg"
              alt="Mahasiswa Baru UPY"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Content Blocks */}
      <div className="space-y-8">
        {contents.map((item) => (
          <section
            key={item.id}
            id={item.slug}
            className="bg-white border border-slate-200 p-6 md:p-8 rounded-xs space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg md:text-xl font-bold text-[#0B2545] flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded-full inline-block"></span>
                {item.title}
              </h3>
              <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-xs">
                Kategori: {item.category}
              </span>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              {item.summary}
            </p>

            <div className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-5 rounded-xs border border-slate-200">
              {item.content}
            </div>
          </section>
        ))}
      </div>

      {/* Unduhan Berkas Maba */}
      <section className="bg-white border border-slate-200 p-6 rounded-xs space-y-4">
        <h3 className="text-base font-bold text-[#0B2545] border-b border-slate-200 pb-2">
          Berkas & Dokumen Penting Mahasiswa Baru
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="p-4 border border-slate-200 rounded-xs bg-slate-50 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-xs text-slate-900 mb-1">Buku Pedoman Akademik S1</h4>
              <p className="text-[11px] text-slate-500 mb-3">Aturan perkuliahan, SKS, dan evaluasi hasil belajar.</p>
            </div>
            <a
              href="/documents/pedoman/pedoman_akademik_s1_upy.pdf"
              download
              className="text-center py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Unduh (PDF)
            </a>
          </div>

          <div className="p-4 border border-slate-200 rounded-xs bg-slate-50 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-xs text-slate-900 mb-1">Kalender Akademik {calendarYear}</h4>
              <p className="text-[11px] text-slate-500 mb-3">Jadwal resmi registrasi, perkuliahan, dan evaluasi semester.</p>
            </div>
            <a
              href={calendarDownloadUrl}
              download
              className="text-center py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Kalender
            </a>
          </div>

          <div className="p-4 border border-slate-200 rounded-xs bg-slate-50 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-xs text-slate-900 mb-1">Panduan Akun SYNTHESIS SSO</h4>
              <p className="text-[11px] text-slate-500 mb-3">Aktivasi email institusi @upy.ac.id dan portal SIAK/Satria.</p>
            </div>
            <a
              href="https://synthesis.upy.ac.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-center py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Buka SSO UPY
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
