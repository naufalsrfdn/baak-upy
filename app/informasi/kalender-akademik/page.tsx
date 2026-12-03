import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import CalendarImageViewer from '@/components/content/CalendarImageViewer';
import { Download, ChevronRight, Home, Calendar as CalendarIcon } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Kalender Akademik Resmi - BAAK Universitas PGRI Yogyakarta',
  description:
    'Gambar dan jadwal resmi kalender akademik Universitas PGRI Yogyakarta (UPY) untuk program Sarjana dan Pascasarjana.',
};

export const revalidate = 60;

export default async function KalenderAkademikPage({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string }>;
}) {
  const { tahun } = await searchParams;
  const selectedYear = tahun || '2025/2026';

  // Fetch optional custom settings from siteSettings
  const settings = await db.siteSetting.findMany({
    where: {
      key: {
        in: [
          'calendar_image_full',
          'calendar_image_ganjil',
          'calendar_image_genap',
          'calendar_pdf_url',
          'calendar_academic_year',
        ],
      },
    },
  });

  const settingsMap = settings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const calendarImages = {
    full: settingsMap.calendar_image_full || '/images/kalender/kalender-akademik-upy-2025-2026.svg',
    ganjil: settingsMap.calendar_image_ganjil || '/images/kalender/kalender-akademik-ganjil-2025-2026.svg',
    genap: settingsMap.calendar_image_genap || '/images/kalender/kalender-akademik-genap-2025-2026.svg',
    pdfUrl: settingsMap.calendar_pdf_url || '/documents/kalender_akademik_upy_2025_2026.pdf',
  };

  const currentYear = settingsMap.calendar_academic_year || selectedYear;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0B2545] flex items-center gap-1 transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <Link href="/informasi/pengumuman" className="hover:text-[#0B2545] transition-colors">
            Informasi
          </Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="font-semibold text-slate-800">Kalender Akademik</span>
        </nav>

        {/* Page Header */}
        <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 mb-2">
              <CalendarIcon className="w-3.5 h-3.5" />
              Tahun Akademik {currentYear}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#0B2545]">
              Kalender Akademik UPY
            </h1>
            <p className="text-xs md:text-sm text-slate-600 mt-1">
              Pratinjau poster gambar resmi kalender akademik Universitas PGRI Yogyakarta. Anda dapat melihat, memperbesar tampilan, dan mengunduh gambar secara langsung.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={calendarImages.pdfUrl}
              download
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span>Unduh Dokumen PDF Resmi</span>
            </a>
          </div>
        </div>

        {/* Interactive Image Viewer */}
        <CalendarImageViewer
          initialYear={currentYear}
          defaultImages={calendarImages}
        />
      </div>
    </div>
  );
}
