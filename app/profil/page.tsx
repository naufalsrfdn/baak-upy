import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { Shield, Target, Users, MapPin, Clock, Compass, Award } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Profil BAAK - Biro Administrasi Akademik Universitas PGRI Yogyakarta',
  description: 'Profil, visi, misi, tugas, fungsi, dan struktur organisasi Biro Administrasi Akademik Universitas PGRI Yogyakarta.',
};

export const revalidate = 60;

export default async function ProfilPage() {
  const siteSettings = await db.siteSetting.findMany({
    where: {
      key: {
        in: ['office_location', 'service_hours_weekday'],
      },
    },
  });

  const settingsMap = siteSettings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const officeLocation =
    settingsMap.office_location || 'Unit 1, Gedung A, Lantai 1, Sayap Kanan Kampus Pusat UPY';
  const serviceHoursWeekday =
    settingsMap.service_hours_weekday || 'Senin – Jumat: 08.00 – 16.00 WIB (Sabtu-Minggu Tutup)';
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-10" id="top">
      {/* Breadcrumb & Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="text-xs text-slate-500 mb-2">
          <Link href="/" className="hover:text-slate-800 transition-colors">Beranda</Link> / <span className="text-[#0B2545] font-semibold">Profil</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Profil Biro Administrasi Akademik (BAAK)
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1 max-w-3xl">
          Mengenal peran, tata kelola, visi misi, tugas fungsi, dan struktur organisasi pelayanan administrasi akademik di Universitas PGRI Yogyakarta.
        </p>

        {/* Quick Anchor Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-amber-600" />
            Lompat Cepat:
          </span>
          <a
            href="#tentang"
            className="px-3 py-1 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-slate-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Tentang BAAK
          </a>
          <a
            href="#visi-misi"
            className="px-3 py-1 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-slate-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Visi &amp; Misi
          </a>
          <a
            href="#tupoksi"
            className="px-3 py-1 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-slate-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Tugas &amp; Fungsi
          </a>
          <a
            href="#struktur"
            className="px-3 py-1 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-slate-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Struktur Organisasi
          </a>
          <a
            href="#lokasi"
            className="px-3 py-1 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-slate-700 text-xs font-medium rounded-full transition-colors border border-slate-200"
          >
            Lokasi &amp; Waktu
          </a>
        </div>
      </div>

      {/* Section 1: Tentang BAAK */}
      <section
        id="tentang"
        className="scroll-mt-36 md:scroll-mt-40 bg-white border border-slate-200 p-6 md:p-8 rounded-xl shadow-xs space-y-6"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Shield className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-[#0B2545]">Tentang BAAK UPY</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 text-xs md:text-sm text-slate-700 leading-relaxed space-y-3">
            <p>
              Biro Administrasi Akademik (BAAK) Universitas PGRI Yogyakarta merupakan unsur pelaksana teknis di bidang pelayanan administrasi akademik yang berada langsung di bawah koordinasi Wakil Rektor Bidang Akademik. BAAK bertugas memberikan pelayanan prima kepada sivitas akademika, terutama mahasiswa, dosen, fakultas, serta para alumni.
            </p>
            <p>
              Sejalan dengan sesanti universitas, <em>&ldquo;Humanis, Glokal, dan Entrepreneur&rdquo;</em>, BAAK terus berbenah dan mengintegrasikan sistem layanan informasi digital guna memastikan tertib tata kelola administrasi perkuliahan, registrasi berkala, pangkalan data pendidikan tinggi (PDDIKTI), serta penerbitan dokumen kelulusan yang akuntabel.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative h-52 w-full rounded-lg overflow-hidden border border-slate-200 shadow-xs">
              <Image
                src="/images/gedung-upy-2026.jpg"
                alt="Gedung Rektorat Kampus Pusat UPY"
                fill
                unoptimized
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-3">
                <span className="text-xs text-white font-medium">Gedung Pusat Rektorat UPY</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-block: Visi & Misi with its own anchor */}
        <div
          id="visi-misi"
          className="scroll-mt-36 md:scroll-mt-40 pt-6 border-t border-slate-200 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" />
            <h3 className="font-bold text-sm text-[#0B2545] uppercase tracking-wide">
              Visi &amp; Misi Layanan BAAK
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 border-l-4 border-[#0B2545] p-4 rounded-r-lg">
              <h4 className="font-bold text-xs text-[#0B2545] mb-2 uppercase tracking-wider">Visi</h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                &ldquo;Menjadi biro pengelola administrasi akademik yang profesional, transparan, dan terintegrasi secara digital guna mendukung Universitas PGRI Yogyakarta yang unggul di tingkat nasional dan berwawasan global.&rdquo;
              </p>
            </div>
            <div className="bg-amber-50/50 border-l-4 border-amber-500 p-4 rounded-r-lg">
              <h4 className="font-bold text-xs text-[#0B2545] mb-2 uppercase tracking-wider">Misi</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4">
                <li>Menyelenggarakan tata kelola data akademik berbasis teknologi informasi terpadu.</li>
                <li>Memberikan pelayanan registrasi, kurikulum, dan kelulusan secara tepat waktu dan akurat.</li>
                <li>Menjamin validitas dan sinkronisasi data institusi dengan Pangkalan Data Pendidikan Tinggi (PDDIKTI).</li>
                <li>Membangun komunikasi prima yang ramah, santun, dan solutif bagi mahasiswa serta alumni.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Tugas dan Fungsi (Tupoksi) */}
      <section
        id="tupoksi"
        className="scroll-mt-36 md:scroll-mt-40 bg-white border border-slate-200 p-6 md:p-8 rounded-xl shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Target className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-[#0B2545]">Tugas Pokok &amp; Fungsi (Tupoksi)</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="border border-slate-200 p-5 rounded-lg bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-8 h-8 rounded-full bg-[#0B2545] text-white flex items-center justify-center font-bold text-xs mb-3 shadow-xs">
              01
            </div>
            <h3 className="font-bold text-xs text-slate-900 mb-1.5">Administrasi Kemahasiswaan &amp; KRS</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Pengelolaan registrasi semester, perubahan KRS (KPRS), perizinan cuti akademik, pengaktifan kembali status studi, mutasi mahasiswa, dan penerbitan KTM.
            </p>
          </div>

          <div className="border border-slate-200 p-5 rounded-lg bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-8 h-8 rounded-full bg-[#0B2545] text-white flex items-center justify-center font-bold text-xs mb-3 shadow-xs">
              02
            </div>
            <h3 className="font-bold text-xs text-slate-900 mb-1.5">Kurikulum &amp; Pangkalan Data (PDDIKTI)</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Sinkronisasi data kurikulum, pelaporan aktivitas perkuliahan semester ke Neo Feeder PDDIKTI, serta fasilitasi perbaikan data mahasiswa (PDM).
            </p>
          </div>

          <div className="border border-slate-200 p-5 rounded-lg bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="w-8 h-8 rounded-full bg-[#0B2545] text-white flex items-center justify-center font-bold text-xs mb-3 shadow-xs">
              03
            </div>
            <h3 className="font-bold text-xs text-slate-900 mb-1.5">Kelulusan, Ijazah &amp; Alumni</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Verifikasi berkas yudisium, pencetakan Surat Keterangan Lulus (SKL), penomoran ijazah nasional (PIN), penerbitan SKPI, serta legalisir dokumen resmi.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Struktur Organisasi BAAK */}
      <section
        id="struktur"
        className="scroll-mt-36 md:scroll-mt-40 bg-white border border-slate-200 p-6 md:p-8 rounded-xl shadow-xs space-y-6"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Users className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-[#0B2545]">Struktur Organisasi BAAK UPY</h2>
        </div>
        <p className="text-xs text-slate-600">
          Susunan hierarki pengelola Biro Administrasi Akademik Universitas PGRI Yogyakarta:
        </p>

        {/* Hierarchy tree box */}
        <div className="space-y-4 max-w-2xl mx-auto text-center">
          <div className="p-4 border-2 border-[#0B2545] bg-slate-50 rounded-lg inline-block min-w-[280px] shadow-xs">
            <div className="text-[11px] font-semibold text-amber-700 uppercase">Pimpinan Biro</div>
            <div className="text-sm font-bold text-[#0B2545]">Kepala Biro Administrasi Akademik (BAAK)</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Penanggung Jawab Umum Kebijakan &amp; Layanan Operasional Akademik</div>
          </div>

          <div className="w-0.5 h-6 bg-slate-300 mx-auto"></div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 border border-slate-300 bg-white rounded-lg shadow-xs">
              <div className="text-[10px] font-semibold text-amber-700 uppercase">Bidang Layanan Mahasiswa</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">Bagian Registrasi &amp; Kemahasiswaan</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Layanan KRS, KTM, Cuti Akademik &amp; Mutasi Mahasiswa</div>
            </div>

            <div className="p-3.5 border border-slate-300 bg-white rounded-lg shadow-xs">
              <div className="text-[10px] font-semibold text-amber-700 uppercase">Bidang Layanan Kelulusan</div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">Bagian Ijazah, SKPI &amp; Kelulusan</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Layanan Yudisium, SKL, PIN Ijazah &amp; Legalisir Alumni</div>
            </div>
          </div>

          <div className="w-0.5 h-6 bg-slate-300 mx-auto"></div>

          <div className="p-3.5 border border-slate-300 bg-white rounded-lg max-w-sm mx-auto shadow-xs">
            <div className="text-[10px] font-semibold text-amber-700 uppercase">Bidang Pangkalan Data</div>
            <div className="text-xs font-bold text-slate-800 mt-0.5">Bagian Pangkalan Data &amp; Pelaporan PDDIKTI</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Pengelolaan Neo Feeder Dikti, Sinkronisasi Nilai &amp; PDM</div>
          </div>
        </div>
      </section>

      {/* Section 4: Lokasi Kantor & Waktu Layanan */}
      <section
        id="lokasi"
        className="scroll-mt-36 md:scroll-mt-40 bg-slate-100 border border-slate-200 p-6 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#0B2545] text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs md:text-sm font-bold text-[#0B2545]">Lokasi Pelayanan Fisik</h4>
            <p className="text-xs text-slate-600">{officeLocation}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#0B2545] text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs md:text-sm font-bold text-[#0B2545]">Waktu Operasional Loket</h4>
            <p className="text-xs text-slate-600">{serviceHoursWeekday}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
