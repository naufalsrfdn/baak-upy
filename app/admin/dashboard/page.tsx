import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import AdminNav from '@/components/layout/AdminNav';
import {
  FolderKanban,
  FileText,
  Bell,
  Newspaper,
  Calendar,
  HelpCircle,
  Plus,
  ArrowRight,
  Star,
  ShieldCheck,
  ExternalLink,
  Settings,
  AlertCircle,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Dashboard Admin - BAAK Universitas PGRI Yogyakarta',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const [
    totalServices,
    totalForms,
    totalDocuments,
    totalAnnouncements,
    totalNews,
    totalFaqs,
    totalAccreditations,
    totalMaba,
    totalAlumni,
    totalGuests,
    todayGuests,
    ratingAggregate,
    calendarSettings,
    recentAnnouncements,
    recentNews,
    featuredServices,
  ] = await Promise.all([
    db.service.count(),
    db.form.count(),
    db.document.count(),
    db.announcement.count(),
    db.news.count(),
    db.fAQ.count(),
    db.accreditation.count(),
    db.mabaContent.count(),
    db.alumniContent.count(),
    db.guestVisit.count(),
    db.guestVisit.count({
      where: { visitDate: { gte: startOfToday, lte: endOfToday } },
    }),
    db.guestVisit.aggregate({
      _avg: { rating: true },
      _count: { rating: true },
    }),
    db.siteSetting.findMany({
      where: {
        key: { in: ['calendar_academic_year', 'calendar_image_full'] },
      },
    }),
    db.announcement.findMany({
      take: 4,
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    }),
    db.news.findMany({
      take: 4,
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    }),
    db.service.findMany({
      take: 6,
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: {
            requirements: true,
            procedures: true,
            forms: true,
          },
        },
      },
    }),
  ]);

  const calendarMap = calendarSettings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const activeCalendarYear = calendarMap.calendar_academic_year || '2025/2026';
  const activeCalendarImage =
    calendarMap.calendar_image_full || '/images/kalender/kalender-akademik-upy-2025-2026.svg';

  const avgRaw = ratingAggregate._avg.rating;
  const avgRating = typeof avgRaw === 'number' && !isNaN(avgRaw) ? avgRaw : 0;
  const displayAvgRating = totalGuests > 0 ? avgRating.toFixed(1) : '0.0';

  const moduleDirectory = [
    {
      title: 'Rating & Ulasan Layanan',
      count: `${totalGuests} ulasan`,
      href: '/admin/daftar-tamu',
      icon: Star,
    },
    {
      title: 'Layanan Akademik',
      count: `${totalServices} layanan`,
      href: '/admin/services',
      icon: FolderKanban,
    },
    {
      title: 'Formulir & Dokumen',
      count: `${totalForms} form • ${totalDocuments} dok`,
      href: '/admin/forms',
      icon: FileText,
    },
    {
      title: 'Pojok Maba & Alumni',
      count: `${totalMaba} maba • ${totalAlumni} alumni`,
      href: '/admin/maba-alumni',
      icon: GraduationCap,
    },
    {
      title: 'Data Akreditasi',
      count: `${totalAccreditations} data`,
      href: '/admin/accreditation',
      icon: ShieldCheck,
    },
    {
      title: 'Pengumuman Akademik',
      count: `${totalAnnouncements} terbit`,
      href: '/admin/announcements',
      icon: Bell,
    },
    {
      title: 'Berita & Kegiatan',
      count: `${totalNews} artikel`,
      href: '/admin/news',
      icon: Newspaper,
    },
    {
      title: 'Tanya Jawab (FAQ)',
      count: `${totalFaqs} item`,
      href: '/admin/faq',
      icon: HelpCircle,
    },
    {
      title: 'Pengaturan Sistem',
      count: 'Profil & Kontak',
      href: '/admin/settings',
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-[#F1F5F9] flex flex-col md:flex-row">
      <AdminNav userName={session.name} />

      <main className="flex-1 p-5 md:p-7 space-y-6 md:h-screen md:overflow-y-auto">
        {/* Top Masthead Bar */}
        <header className="bg-white border border-slate-200 border-l-4 border-l-[#0B2545] rounded-xs px-5 py-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              {todayFormatted} &bull; Tahun Akademik {activeCalendarYear}
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-[#0B2545] mt-0.5 leading-tight">
              Dashboard Operasional BAAK UPY
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Masuk sebagai <span className="font-semibold text-slate-700">{session.name}</span>. Ringkasan layanan, publikasi website, dan indeks kepuasan mahasiswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/admin/announcements"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs shadow-2xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              Pengumuman Baru
            </Link>
            <Link
              href="/admin/news"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-[#0B2545] border border-slate-300 text-xs font-semibold rounded-xs transition-colors"
            >
              <Newspaper className="w-3.5 h-3.5 text-slate-500" />
              Tulis Berita
            </Link>
            <Link
              href="/admin/services"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-[#0B2545] border border-slate-300 text-xs font-semibold rounded-xs transition-colors"
            >
              <FolderKanban className="w-3.5 h-3.5 text-slate-500" />
              Kelola Layanan
            </Link>
          </div>
        </header>

        {/* 4 Balanced Primary KPI Cards (Rating cukup di sini) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* KPI 1: Indeks Kepuasan */}
          <Link
            href="/admin/daftar-tamu"
            className="bg-white border border-slate-200 border-t-2 border-t-amber-500 rounded-xs p-4 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Indeks Kepuasan
                </p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-extrabold text-[#0B2545] tabular-nums">
                    {displayAvgRating}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-xs bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                <strong className="text-slate-700">{totalGuests}</strong> ulasan ({todayGuests} hari ini)
              </span>
              <span className="font-semibold text-[#0B2545] group-hover:text-amber-700 inline-flex items-center gap-0.5">
                Detail <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </Link>

          {/* KPI 2: Layanan & Formulir */}
          <Link
            href="/admin/services"
            className="bg-white border border-slate-200 border-t-2 border-t-[#0B2545] rounded-xs p-4 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Layanan Akademik
                </p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-extrabold text-[#0B2545] tabular-nums">
                    {totalServices}
                  </span>
                  <span className="text-xs font-medium text-slate-500">layanan aktif</span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-xs bg-slate-100 border border-slate-200 text-[#0B2545] flex items-center justify-center shrink-0">
                <FolderKanban className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                <strong className="text-slate-700">{totalForms}</strong> formulir &bull; <strong className="text-slate-700">{totalDocuments}</strong> dokumen
              </span>
              <span className="font-semibold text-[#0B2545] group-hover:text-amber-700 inline-flex items-center gap-0.5">
                Kelola <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </Link>

          {/* KPI 3: Publikasi Website */}
          <Link
            href="/admin/announcements"
            className="bg-white border border-slate-200 border-t-2 border-t-emerald-600 rounded-xs p-4 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Publikasi Informasi
                </p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-extrabold text-[#0B2545] tabular-nums">
                    {totalAnnouncements + totalNews}
                  </span>
                  <span className="text-xs font-medium text-slate-500">konten terbit</span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-xs bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                <strong className="text-slate-700">{totalAnnouncements}</strong> pengumuman &bull; <strong className="text-slate-700">{totalNews}</strong> berita
              </span>
              <span className="font-semibold text-[#0B2545] group-hover:text-amber-700 inline-flex items-center gap-0.5">
                Kelola <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </Link>

          {/* KPI 4: Akreditasi & FAQ */}
          <Link
            href="/admin/accreditation"
            className="bg-white border border-slate-200 border-t-2 border-t-slate-600 rounded-xs p-4 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Akreditasi &amp; Bantuan
                </p>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-extrabold text-[#0B2545] tabular-nums">
                    {totalAccreditations}
                  </span>
                  <span className="text-xs font-medium text-slate-500">SK akreditasi</span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-xs bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                <strong className="text-slate-700">{totalFaqs}</strong> FAQ &bull; TA {activeCalendarYear}
              </span>
              <span className="font-semibold text-[#0B2545] group-hover:text-amber-700 inline-flex items-center gap-0.5">
                Kelola <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        </section>

        {/* Main Asymmetric 2-Column Operational Workspace */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLUMNS: Latest Publications + Academic Services Overview */}
          <div className="xl:col-span-8 space-y-6">
            {/* Panel 1: Publikasi Website (Pengumuman + Berita) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pengumuman Terbaru */}
              <div className="bg-white border border-slate-200 rounded-xs shadow-2xs overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                  <h2 className="text-xs font-bold text-[#0B2545] uppercase tracking-wider flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Pengumuman Terbaru</span>
                  </h2>
                  <Link
                    href="/admin/announcements"
                    className="text-[11px] font-semibold text-[#0B2545] hover:text-amber-700 inline-flex items-center gap-0.5"
                  >
                    Kelola <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="divide-y divide-slate-100 flex-1">
                  {recentAnnouncements.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Belum ada pengumuman.
                    </div>
                  ) : (
                    recentAnnouncements.map((ann) => (
                      <div
                        key={ann.id}
                        className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {ann.isImportant && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-xs text-[10px] font-bold">
                                <AlertCircle className="w-2.5 h-2.5" /> Penting
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-xs text-[10px] font-semibold">
                              {ann.category?.name || 'Akademik'}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {formatDateIndo(ann.publishedAt)}
                            </span>
                          </div>
                          <h3 className="text-xs font-bold text-slate-800 leading-snug line-clamp-2">
                            {ann.title}
                          </h3>
                        </div>

                        <Link
                          href={`/informasi/pengumuman/${ann.slug}`}
                          target="_blank"
                          className="shrink-0 p-1 text-slate-400 hover:text-[#0B2545]"
                          title="Buka halaman publik"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Berita BAAK Terbaru */}
              <div className="bg-white border border-slate-200 rounded-xs shadow-2xs overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                  <h2 className="text-xs font-bold text-[#0B2545] uppercase tracking-wider flex items-center gap-1.5">
                    <Newspaper className="w-3.5 h-3.5 text-amber-600" />
                    <span>Berita BAAK Terbaru</span>
                  </h2>
                  <Link
                    href="/admin/news"
                    className="text-[11px] font-semibold text-[#0B2545] hover:text-amber-700 inline-flex items-center gap-0.5"
                  >
                    Kelola <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="divide-y divide-slate-100 flex-1">
                  {recentNews.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Belum ada berita dipublikasikan.
                    </div>
                  ) : (
                    recentNews.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-xs text-[10px] font-semibold">
                              {item.category?.name || 'Kegiatan'}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {formatDateIndo(item.publishedAt)}
                            </span>
                          </div>
                          <h3 className="text-xs font-bold text-slate-800 leading-snug line-clamp-2">
                            {item.title}
                          </h3>
                        </div>

                        <Link
                          href={`/informasi/berita/${item.slug}`}
                          target="_blank"
                          className="shrink-0 p-1 text-slate-400 hover:text-[#0B2545]"
                          title="Baca di halaman publik"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Panel 2: Status & Kelengkapan Layanan Akademik */}
            <div className="bg-white border border-slate-200 rounded-xs shadow-2xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#0B2545] uppercase tracking-wider flex items-center gap-2">
                  <FolderKanban className="w-4 h-4 text-[#0B2545]" />
                  <span>Ringkasan Layanan Akademik &amp; Kelengkapan</span>
                </h2>
                <Link
                  href="/admin/services"
                  className="text-xs font-semibold text-[#0B2545] hover:text-amber-700 inline-flex items-center gap-1"
                >
                  Kelola Semua Layanan <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-4 font-bold">Nama Layanan</th>
                      <th className="py-2.5 px-3 font-bold">Kategori</th>
                      <th className="py-2.5 px-3 font-bold text-center">Kelengkapan</th>
                      <th className="py-2.5 px-3 font-bold">Estimasi</th>
                      <th className="py-2.5 px-4 font-bold text-right">Publik</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {featuredServices.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400">
                          Belum ada layanan akademik terdaftar.
                        </td>
                      </tr>
                    ) : (
                      featuredServices.map((svc) => (
                        <tr key={svc.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#0B2545] leading-snug">
                              {svc.title}
                            </div>
                            <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                              {svc.summary}
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-xs bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-[10px]">
                              {svc.category}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-xs">
                              {svc._count.requirements} Syarat &bull; {svc._count.procedures} Tahap &bull; {svc._count.forms} Form
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                            {svc.processingTime || '1-3 Hari Kerja'}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <Link
                              href={`/layanan/${svc.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#0B2545]"
                              title="Buka halaman layanan publik"
                            >
                              Lihat <ExternalLink className="w-3 h-3" />
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: Active Calendar Preview + Content Modules Directory */}
          <div className="xl:col-span-4 space-y-6">
            {/* Panel 3: Pratinjau Kalender Akademik Aktif */}
            <div className="bg-white border border-slate-200 rounded-xs shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#0B2545] uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Kalender Akademik Aktif</span>
                </h2>
                <span className="text-[11px] font-bold text-[#0B2545] bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-xs">
                  {activeCalendarYear}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <div className="border border-slate-200 rounded-xs bg-slate-50 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeCalendarImage}
                    alt={`Poster Kalender Akademik ${activeCalendarYear}`}
                    className="w-full h-48 object-contain mx-auto"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/admin/calendar"
                    className="text-center py-2 px-3 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors"
                  >
                    Ganti Poster
                  </Link>
                  <Link
                    href="/informasi/kalender-akademik"
                    target="_blank"
                    className="text-center py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold rounded-xs transition-colors inline-flex items-center justify-center gap-1"
                  >
                    Lihat Publik <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Panel 4: Direktori Modul Konten */}
            <div className="bg-white border border-slate-200 rounded-xs shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                <h2 className="text-xs font-bold text-[#0B2545] uppercase tracking-wider">
                  Direktori Modul Konten
                </h2>
              </div>

              <div className="divide-y divide-slate-100">
                {moduleDirectory.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-xs bg-slate-100 group-hover:bg-[#0B2545] group-hover:text-white text-slate-600 flex items-center justify-center shrink-0 transition-colors">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-semibold text-slate-800 group-hover:text-[#0B2545] truncate">
                          {mod.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] font-medium text-slate-500">
                          {mod.count}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0B2545]" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
