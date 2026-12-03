'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  // Hide public footer on all admin routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-[#0B2545] text-slate-300 border-t-4 border-amber-500">
      {/* Migration Notice Banner: BAAK Box Lama */}
      <div className="bg-[#07192F] border-b border-slate-700/80 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-2 text-slate-300 text-center sm:text-left">
            <span className="bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded-xs border border-amber-500/40">
              Informasi Masa Transisi
            </span>
            <span>
              Arsip dokumen Google Sites <strong>BAAK Box Lama</strong> tetap aktif dan dapat diakses selama masa pembaruan sistem.
            </span>
          </div>
          <a
            href="https://sites.google.com/view/baakbox/home?pli=1&authuser=0"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-4 decoration-amber-400/50"
          >
            Akses BAAK Box Lama
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Column 1: Identity */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 shrink-0">
              <Image
                src="/images/logo-upy-emblem.png"
                alt="Logo Resmi UPY"
                width={48}
                height={48}
                className="object-contain w-full h-full"
              />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                UNIVERSITAS PGRI YOGYAKARTA
              </div>
              <div className="text-base font-bold text-white leading-tight">
                Biro Administrasi Akademik
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Unit pengelola administrasi akademik, registrasi kemahasiswaan, kurikulum, data kelulusan, dan legalisir ijazah di lingkungan Universitas PGRI Yogyakarta.
          </p>
          <div className="text-xs text-amber-400 font-medium">
            Sesanti: <em>&ldquo;Humanis, Glokal, dan Entrepreneur&rdquo;</em>
          </div>
        </div>

        {/* Column 2: Location & Service Hours */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-700 pb-2">
            Lokasi & Jam Layanan
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Unit 1, Gedung A, Lantai 1, Sayap Kanan<br />
                Jl. PGRI I Sonosewu No. 117, Daerah Istimewa Yogyakarta 55182
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-200">Senin – Jumat:</p>
                <p>08.00 – 16.00 WIB (Istirahat 12.00 – 13.00 WIB)</p>
                <p className="text-[11px] text-slate-400 mt-1">Sabtu, Minggu & Hari Libur Nasional: Tutup</p>
              </div>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>(0274) 376808, 418077</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span>baak@upy.ac.id</span>
            </li>
          </ul>
        </div>

        {/* Column 3: Quick Navigation */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-700 pb-2">
            Layanan Utama
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li>
              <Link href="/daftar-tamu" className="text-amber-400 font-semibold hover:text-amber-300 transition-colors">
                Rating & Kepuasan Layanan
              </Link>
            </li>
            <li>
              <Link href="/download" className="hover:text-amber-400 transition-colors">
                Formulir &amp; Unduhan BAAK
              </Link>
            </li>
            <li>
              <Link href="/layanan/ktm" className="hover:text-amber-400 transition-colors">
                Kartu Tanda Mahasiswa (KTM)
              </Link>
            </li>
            <li>
              <Link href="/layanan/skl" className="hover:text-amber-400 transition-colors">
                Surat Keterangan Lulus (SKL)
              </Link>
            </li>
            <li>
              <Link href="/layanan/skpi" className="hover:text-amber-400 transition-colors">
                Surat Keterangan Pendamping Ijazah (SKPI)
              </Link>
            </li>
            <li>
              <Link href="/layanan/legalisir" className="hover:text-amber-400 transition-colors">
                Legalisir Ijazah & Transkrip
              </Link>
            </li>
            <li>
              <Link href="/layanan/verifikasi-ijazah" className="hover:text-amber-400 transition-colors">
                Verifikasi Ijazah untuk Instansi
              </Link>
            </li>
            <li>
              <Link href="/maba" className="hover:text-amber-400 transition-colors">
                Pojok Mahasiswa Baru (Maba)
              </Link>
            </li>
            <li>
              <Link href="/alumni" className="hover:text-amber-400 transition-colors">
                Pojok Alumni UPY
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Sistem Kampus UPY & Tautan Terkait */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-700 pb-2">
            Sistem Digital Kampus
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li>
              <a
                href="https://synthesis.upy.ac.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                SYNTHESIS SSO UPY
              </a>
            </li>
            <li>
              <a
                href="https://upy.ac.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                Website Utama UPY
              </a>
            </li>
            <li>
              <a
                href="https://pddikti.kemdikbud.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                PDDIKTI Kemendikbudristek
              </a>
            </li>
            <li>
              <a
                href="https://pmb.upy.ac.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                Penerimaan Mahasiswa Baru (PMB)
              </a>
            </li>
            <li>
              <a
                href="https://tracerstudy.upy.ac.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-amber-400 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                Tracer Study Alumni UPY
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#07192F] border-t border-slate-800 py-4 px-4 text-xs text-slate-400 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            &copy; {currentYear} Biro Administrasi Akademik (BAAK) – Universitas PGRI Yogyakarta. Hak cipta dilindungi undang-undang.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/profil" className="hover:text-slate-200">
              Profil BAAK
            </Link>
            <span>•</span>
            <Link href="/faq" className="hover:text-slate-200">
              Bantuan & FAQ
            </Link>
            <span>•</span>
            <Link href="/kontak" className="hover:text-slate-200">
              Lokasi Kampus
            </Link>
            <span>•</span>
            <a
              href="https://artapage.biz.id"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 hover:text-amber-300 font-semibold transition-colors"
            >
              Dev By ArtaPage
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
