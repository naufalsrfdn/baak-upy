import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import db from '@/lib/db/prisma';
import { 
  Calendar, 
  FileText, 
  CreditCard, 
  Award, 
  CheckCircle2, 
  BookOpen, 
  GraduationCap,
  ArrowRight,
  Download,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Clock,
  Layers,
  Star
} from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

export const revalidate = 60; // ISR cache revalidation every minute

export default async function HomePage() {
  // Fetch real data from MySQL database
  const [announcements, services, calendarSettings, mabaContent, alumniContent] = await Promise.all([
    db.announcement.findMany({
      where: { isPublished: true },
      take: 4,
      orderBy: [{ isImportant: 'desc' }, { publishedAt: 'desc' }],
      include: { category: true },
    }),
    db.service.findMany({
      where: { isPublished: true },
      take: 6,
      orderBy: { createdAt: 'asc' },
    }),
    db.siteSetting.findMany({
      where: {
        key: {
          in: [
            'calendar_image_full',
            'calendar_pdf_url',
            'calendar_academic_year',
          ],
        },
      },
    }),
    db.mabaContent.findMany({
      where: { isPublished: true },
      take: 2,
      orderBy: { orderIndex: 'asc' },
    }),
    db.alumniContent.findMany({
      where: { isPublished: true },
      take: 2,
      orderBy: { orderIndex: 'asc' },
    }),
  ]);

  const calendarMap = calendarSettings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const calendarYear = calendarMap.calendar_academic_year || '2025/2026';
  const calendarImageFull =
    calendarMap.calendar_image_full || '/images/kalender/kalender-akademik-upy-2025-2026.svg';
  const calendarPdfUrl =
    calendarMap.calendar_pdf_url || calendarImageFull;

  const quickAccessItems = [
    { title: 'Rating Layanan', href: '/daftar-tamu', icon: Star, desc: 'Penilaian & ulasan layanan' },
    { title: 'Kalender Akademik', href: '/informasi/kalender-akademik', icon: Calendar, desc: 'Jadwal registrasi & perkuliahan' },
    { title: 'Formulir Resmi', href: '/download', icon: FileText, desc: 'Unduh berkas administrasi' },
    { title: 'KTM & Sementara', href: '/layanan/ktm', icon: CreditCard, desc: 'Pengurusan identitas mahasiswa' },
    { title: 'Surat Ket. Lulus (SKL)', href: '/layanan/skl', icon: Award, desc: 'Penerbitan SKL pasca yudisium' },
    { title: 'SKPI', href: '/layanan/skpi', icon: Layers, desc: 'Pendamping ijazah & kompetensi' },
    { title: 'Verifikasi Ijazah', href: '/layanan/verifikasi-ijazah', icon: CheckCircle2, desc: 'Validasi untuk instansi & alumni' },
    { title: 'Pojok Maba', href: '/maba', icon: BookOpen, desc: 'Panduan mahasiswa baru' },
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Formal Institutional Hero (Blended Transparent Campus Photo Background on Mobile) */}
      <section className="relative overflow-hidden bg-[#0B2545] text-white border-b-4 border-amber-500 py-12 md:py-16">
        <style>{`@media (min-width: 768px) { .hero-mobile-bg { display: none !important; } }`}</style>
        {/* Semi-transparent background photo blended with navy gradient (Mobile only) */}
        <div className="hero-mobile-bg absolute inset-0 z-0 pointer-events-none select-none md:hidden">
          <Image
            src="/images/gedung-upy-2026.jpg"
            alt="Latar Gedung Kampus Pusat Universitas PGRI Yogyakarta"
            fill
            priority
            unoptimized
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B2545]/75 via-[#0B2545]/65 to-[#0B2545]/90" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight mb-4 leading-tight drop-shadow-sm">
                Biro Administrasi Akademik
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-slate-200/95 font-normal leading-relaxed mb-7 max-w-2xl">
                Pusat informasi dan layanan administrasi akademik, registrasi kemahasiswaan, kurikulum, data kelulusan, dan legalisir dokumen resmi di lingkungan Universitas PGRI Yogyakarta.
              </p>

              {/* Uniform 2x2 Action Grid on Mobile, Uniform Row on Desktop */}
              <div className="grid grid-cols-2 md:flex md:flex-wrap items-stretch gap-2.5 sm:gap-3">
                <Link
                  href="/layanan"
                  className="h-11 px-4 bg-amber-500 hover:bg-amber-400 text-[#0B2545] font-bold text-xs sm:text-sm rounded-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <span>Lihat Layanan</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
                <Link
                  href="/daftar-tamu"
                  className="h-11 px-4 bg-amber-400/15 hover:bg-amber-400/25 backdrop-blur-xs text-amber-300 font-semibold text-xs sm:text-sm rounded-xs border border-amber-400/40 transition-all flex items-center justify-center gap-1.5"
                >
                  <Star className="w-3.5 h-3.5 shrink-0 fill-amber-400/30" />
                  <span>Rating Layanan</span>
                </Link>
                <Link
                  href="/informasi/pengumuman"
                  className="h-11 px-4 bg-white/10 hover:bg-white/20 backdrop-blur-xs text-white font-semibold text-xs sm:text-sm rounded-xs border border-white/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                  <span>Info Akademik</span>
                </Link>
                <a
                  href="https://sites.google.com/view/baakbox/home?pli=1&authuser=0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-4 bg-slate-900/50 hover:bg-slate-900/75 backdrop-blur-xs text-amber-300 hover:text-white font-semibold text-xs sm:text-sm border border-amber-500/40 rounded-xs transition-all flex items-center justify-center gap-1.5"
                  title="Buka arsip BAAK Box Google Sites"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>BAAK Box Lama</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 hidden lg:block">
              <div className="relative rounded-sm overflow-hidden border-2 border-white/15 bg-slate-800/80 backdrop-blur-xs shadow-2xl">
                <div className="relative h-64 w-full">
                  <Image
                    src="/images/gedung-upy-2026.jpg"
                    alt="Gedung Rektorat Kampus Pusat Universitas PGRI Yogyakarta"
                    fill
                    priority
                    unoptimized
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2545]/90 via-transparent to-transparent flex items-end p-4">
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                        Kampus Pusat UPY
                      </span>
                      <p className="text-xs font-medium text-white">
                        Jl. PGRI I No. 117, Sonosewu, D.I. Yogyakarta
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-[#081B33]/95 border-t border-slate-700 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-2 text-white font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Loket Layanan Terpadu BAAK
                  </span>
                  <span className="text-xs text-amber-300 font-bold">Senin - Jumat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Access Hub (Akses Cepat Layanan) */}
      <section className="max-w-7xl mx-auto px-4 -mt-6">
        <div className="bg-white border border-slate-200 shadow-xs rounded-sm p-4 md:p-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
            <h2 className="text-sm md:text-base font-bold text-[#0B2545] uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-4 bg-amber-500 inline-block rounded-xs"></span>
              Akses Cepat Layanan Akademik
            </h2>
            <Link
              href="/layanan"
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              Semua Layanan <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="p-3 text-center border border-slate-200 hover:border-[#0B2545] hover:bg-slate-50 transition-all rounded-xs flex flex-col items-center justify-center group"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-[#0B2545] group-hover:text-white text-[#0B2545] flex items-center justify-center mb-2 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-slate-800 group-hover:text-[#0B2545] leading-tight mb-1">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-slate-500 line-clamp-1">
                    {item.desc}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Pengumuman Terbaru & Kalender Akademik Aktif (Two-Column Layout) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Kolom 1-2: Pengumuman Terbaru */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#0B2545] pb-2">
              <h2 className="text-lg font-bold text-[#0B2545] flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-600" />
                Pengumuman BAAK Terbaru
              </h2>
              <Link
                href="/informasi/pengumuman"
                className="text-xs font-semibold text-[#0B2545] hover:text-amber-700 flex items-center gap-1"
              >
                Arsip Pengumuman <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className={`p-4 border bg-white rounded-xs transition-colors ${
                    ann.isImportant
                      ? 'border-amber-400 bg-amber-50/30'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                    {ann.isImportant && (
                      <span className="bg-red-100 text-red-800 font-bold px-1.5 py-0.5 rounded-xs text-[10px] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Penting
                      </span>
                    )}
                    <span className="text-amber-800 font-semibold">
                      {ann.category?.name || 'Akademik'}
                    </span>
                    <span>•</span>
                    <time dateTime={ann.publishedAt.toISOString()}>
                      {formatDateIndo(ann.publishedAt)}
                    </time>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 hover:text-[#0B2545] mb-2 leading-snug">
                    <Link href={`/informasi/pengumuman/${ann.slug}`}>
                      {ann.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
                    {ann.summary}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                    <Link
                      href={`/informasi/pengumuman/${ann.slug}`}
                      className="font-semibold text-[#0B2545] hover:text-amber-700 inline-flex items-center gap-1"
                    >
                      Lihat Rincian Pengumuman <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                    {ann.attachmentUrl && (
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Download className="w-3 h-3" /> Lampiran Tersedia
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Kolom 3: Kalender Akademik Aktif (Poster Foto dari Admin) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#0B2545] pb-2">
              <h2 className="text-lg font-bold text-[#0B2545] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-600" />
                Kalender Akademik
              </h2>
              <span className="text-xs font-semibold bg-slate-100 text-[#0B2545] px-2 py-0.5 rounded-xs border border-slate-200">
                {calendarYear}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xs p-3 space-y-3 shadow-xs">
              <Link
                href="/informasi/kalender-akademik"
                className="block relative rounded-xs overflow-hidden border border-slate-200 bg-slate-50 group"
                title="Klik untuk memperbesar Kalender Akademik"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={calendarImageFull}
                  alt={`Kalender Akademik UPY ${calendarYear}`}
                  className="w-full h-auto max-h-[380px] object-contain mx-auto group-hover:scale-[1.02] transition-transform duration-200"
                />
                <div className="bg-[#0B2545]/90 text-white text-[11px] font-medium px-3 py-1.5 flex items-center justify-between">
                  <span>Kalender Akademik TA {calendarYear}</span>
                  <span className="text-amber-300 font-semibold">Perbesar &rarr;</span>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <Link
                  href="/informasi/kalender-akademik"
                  className="flex-1 text-center py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xs border border-slate-300 transition-colors"
                >
                  Lihat Kalender Lengkap
                </Link>
                <a
                  href={calendarPdfUrl}
                  download
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors"
                  title="Unduh Kalender Akademik Resmi"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Layanan BAAK Berdasarkan Kategori */}
      <section className="bg-slate-100 border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-slate-300 pb-3">
            <div>
              <h2 className="text-xl font-bold text-[#0B2545]">
                Layanan Administrasi BAAK
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Layanan terstruktur dilengkapi persyaratan, alur prosedur, dan formulir resmi.
              </p>
            </div>
            <Link
              href="/layanan"
              className="text-xs font-bold text-[#0B2545] hover:text-amber-700 flex items-center gap-1"
            >
              Katalog Lengkap Seluruh Layanan <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="bg-white border border-slate-200 p-5 rounded-xs hover:border-[#0B2545] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-xs font-medium border border-slate-200">
                      {svc.category}
                    </span>
                    <span className="text-[11px] text-amber-700 font-semibold">
                      Sasaran: {svc.targetGroup}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B2545] mb-2 leading-snug">
                    <Link href={`/layanan/${svc.slug}`} className="hover:underline">
                      {svc.title}
                    </Link>
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {svc.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {svc.processingTime || '1-3 Hari'}
                  </span>
                  <Link
                    href={`/layanan/${svc.slug}`}
                    className="font-bold text-[#0B2545] hover:text-amber-700 flex items-center gap-1"
                  >
                    Prosedur & Syarat <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pojok Maba & Pojok Alumni (Two Distinct Academic Hubs) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Box 1: Pojok Mahasiswa Baru (Maba) */}
          <div className="border border-slate-200 bg-white p-6 rounded-xs relative flex flex-col justify-between">
            <div>
              <div className="relative h-40 w-full mb-4 rounded-xs overflow-hidden border border-slate-200 bg-slate-100">
                <Image
                  src="/images/mahasiswa-upy-2026.jpg"
                  alt="Mahasiswa Universitas PGRI Yogyakarta"
                  fill
                  unoptimized
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-xs text-white font-medium">
                    Orientasi Akademik & Bimbingan KRS Mahasiswa Baru
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-bold text-[#0B2545]">
                    Pojok Mahasiswa Baru (Maba)
                  </h3>
                </div>
                <Link
                  href="/maba"
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800"
                >
                  Buka Pojok Maba &rarr;
                </Link>
              </div>

              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                Panduan penting bagi mahasiswa baru Universitas PGRI Yogyakarta mengenai aktivasi akun SIAK/Satria, sistem KRS mandiri, kalender perkuliahan, dan glosarium istilah akademik.
              </p>

              <ul className="space-y-2.5 text-xs text-slate-700 mb-4">
                {mabaContent.map((item) => (
                  <li key={item.id} className="flex items-start gap-2 border-l-2 border-amber-500 pl-3 py-0.5">
                    <div>
                      <h4 className="font-bold text-slate-900">{item.title}</h4>
                      <p className="text-slate-500 line-clamp-1 text-[11px]">{item.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/maba"
              className="inline-block text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#0B2545] px-3.5 py-2 rounded-xs border border-slate-300 transition-colors text-center"
            >
              Pelajari Panduan Lengkap Mahasiswa Baru
            </Link>
          </div>

          {/* Box 2: Pojok Alumni */}
          <div className="border border-slate-200 bg-white p-6 rounded-xs relative flex flex-col justify-between">
            <div>
              <div className="relative h-40 w-full mb-4 rounded-xs overflow-hidden border border-slate-200 bg-slate-100">
                <Image
                  src="/images/wisuda-upy-2026.jpg"
                  alt="Wisuda Sarjana & Magister UPY"
                  fill
                  unoptimized
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-xs text-white font-medium">
                    Upacara Wisuda, Ijazah & Verifikasi Dokumen Alumni
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-bold text-[#0B2545]">
                    Pojok Alumni UPY
                  </h3>
                </div>
                <Link
                  href="/alumni"
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800"
                >
                  Buka Pojok Alumni &rarr;
                </Link>
              </div>

              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                Layanan khusus alumni lulusan Universitas PGRI Yogyakarta untuk legalisir ijazah dan transkrip, verifikasi keaslian ijazah untuk instansi kerja, pelacakan status di PDDIKTI, serta permohonan SKPI.
              </p>

              <ul className="space-y-2.5 text-xs text-slate-700 mb-4">
                {alumniContent.map((item) => (
                  <li key={item.id} className="flex items-start gap-2 border-l-2 border-[#0B2545] pl-3 py-0.5">
                    <div>
                      <h4 className="font-bold text-slate-900">{item.title}</h4>
                      <p className="text-slate-500 line-clamp-1 text-[11px]">{item.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/alumni"
              className="inline-block text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#0B2545] px-3.5 py-2 rounded-xs border border-slate-300 transition-colors text-center"
            >
              Layanan & Administrasi Khusus Alumni
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Kotak Pengumuman Masa Migrasi BAAK Box */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="border-2 border-dashed border-amber-400 bg-amber-50/50 p-5 rounded-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-amber-800 font-bold text-xs">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Pembaruan Sistem Layanan Akademik
            </div>
            <p className="text-xs text-slate-700">
              Website BAAK Box lama (Google Sites) tetap dapat Anda kunjungi apabila Anda membutuhkan perbandingan arsip berkas lampau. Seluruh formulir resmi kini telah dimodernisasi pada website ini.
            </p>
          </div>
          <a
            href="https://sites.google.com/view/baakbox/home?pli=1&authuser=0"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-amber-300 hover:text-white text-xs font-bold rounded-xs flex items-center gap-1.5 transition-colors shadow-xs"
          >
            Akses Google Sites BAAK Box
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
