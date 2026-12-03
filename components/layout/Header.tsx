'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  Search,
  ExternalLink
} from 'lucide-react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const pathname = usePathname();

  // Close mobile drawer when route changes
  React.useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  // Hide public header on all admin routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const navLinks = [
    { name: 'Beranda', href: '/' },
    { name: 'Profil', href: '/profil' },
    {
      name: 'Layanan',
      href: '/layanan',
      dropdown: [
        { name: 'Katalog Semua Layanan', href: '/layanan' },
        { name: 'KTM & KTM Sementara', href: '/layanan/ktm' },
        { name: 'Surat Keterangan Lulus (SKL)', href: '/layanan/skl' },
        { name: 'SKPI', href: '/layanan/skpi' },
        { name: 'Legalisir Ijazah', href: '/layanan/legalisir' },
        { name: 'Verifikasi Ijazah', href: '/layanan/verifikasi-ijazah' },
        { name: 'Cuti Akademik', href: '/layanan/cuti-akademik' },
        { name: 'Perubahan KRS (KPRS)', href: '/layanan/perubahan-krs' },
      ],
    },
    {
      name: 'Informasi',
      href: '/informasi/pengumuman',
      dropdown: [
        { name: 'Pengumuman Akademik', href: '/informasi/pengumuman' },
        { name: 'Berita BAAK', href: '/informasi/berita' },
        { name: 'Kalender Akademik', href: '/informasi/kalender-akademik' },
        { name: 'Pedoman Akademik', href: '/informasi/pedoman-akademik' },
      ],
    },
    { name: 'Rating Layanan', href: '/daftar-tamu' },
    { name: 'Mahasiswa Baru', href: '/maba' },
    { name: 'Alumni', href: '/alumni' },
    { name: 'Akreditasi', href: '/akreditasi' },
    { name: 'Download', href: '/download' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Kontak', href: '/kontak' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      {/* Main Branding Header */}
      <div className="relative z-50 bg-white max-w-7xl mx-auto px-4 py-2 sm:py-3 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 group min-w-0 flex-1 sm:flex-initial">
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0">
            <Image
              src="/images/logo-upy-emblem.png"
              alt="Logo Resmi Universitas PGRI Yogyakarta"
              width={48}
              height={48}
              className="object-contain w-full h-full"
              priority
            />
          </div>
          <div className="min-w-0">
            <div className="hidden md:block text-[11px] font-bold text-amber-700 tracking-wider uppercase">
              UNIVERSITAS PGRI YOGYAKARTA
            </div>
            <div className="text-sm sm:text-base md:text-xl font-bold text-[#0B2545] leading-snug md:leading-tight">
              Biro Administrasi
              <br className="md:hidden" />
              <span className="hidden md:inline"> </span>
              Akademik (BAAK)
            </div>
          </div>
        </Link>

        {/* Search Bar & Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            href="/search"
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors"
            title="Cari layanan, formulir, atau pengumuman"
          >
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="hidden sm:inline">Cari...</span>
          </Link>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-slate-700 hover:text-[#0B2545] hover:bg-slate-100 rounded-md focus:outline-none cursor-pointer shrink-0 transition-colors touch-manipulation select-none relative z-30"
            aria-label={mobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 pointer-events-none" />
            ) : (
              <Menu className="w-6 h-6 pointer-events-none" />
            )}
          </button>
        </div>
      </div>

      {/* Primary Navigation Bar (Desktop) */}
      <nav className="bg-[#0B2545] text-white border-t border-slate-700 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex items-center">
          <ul className="flex items-center text-sm font-medium">
            {navLinks.map((item) => {
              if (item.dropdown) {
                const isDropdownActive =
                  (item.href && pathname === item.href) ||
                  item.dropdown.some((sub) => pathname === sub.href);

                return (
                  <li key={item.name} className="relative group">
                    <Link
                      href={item.href || item.dropdown[0].href}
                      className={`px-3.5 py-2.5 flex items-center gap-1 hover:bg-[#133E70] text-slate-100 transition-colors ${isDropdownActive ? 'bg-[#133E70] text-amber-300 font-semibold' : ''
                        }`}
                    >
                      <span>{item.name}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:rotate-180 transition-transform" />
                    </Link>
                    <div className="absolute left-0 top-full hidden group-hover:block w-64 bg-white text-slate-800 shadow-md border border-slate-200 py-1.5 z-50">
                      {item.dropdown.map((sub) => (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          className="block px-4 py-2 text-xs hover:bg-slate-100 hover:text-[#0B2545] border-b border-slate-100 last:border-none transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </li>
                );
              }

              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`px-3.5 py-2.5 block text-slate-100 hover:bg-[#133E70] transition-colors ${isActive ? 'bg-[#133E70] text-amber-300 font-semibold' : ''
                      }`}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer Menu (Floating Overlay agar tidak mendorong konten ke bawah) */}
      {mobileMenuOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 z-40 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="md:hidden absolute left-0 right-0 top-full z-50 bg-slate-900 text-white border-t border-slate-800 px-4 py-4 space-y-2 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain shadow-2xl">
          {navLinks.map((item) => {
            if (item.dropdown) {
              const isOpen = openDropdown === item.name;
              return (
                <div key={item.name} className="border-b border-slate-800 pb-1">
                  <button
                    type="button"
                    onClick={() => toggleDropdown(item.name)}
                    className="w-full flex items-center justify-between py-2 text-sm font-medium text-slate-200 hover:text-amber-400 cursor-pointer select-none"
                  >
                    <span>{item.name}</span>
                    <ChevronDown className={`w-4 h-4 pointer-events-none transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="pl-4 space-y-1 bg-slate-950 py-2 rounded-sm my-1">
                      {item.dropdown.map((sub) => (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 text-xs text-slate-300 hover:text-white"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div key={item.name} className="border-b border-slate-800 pb-1">
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-slate-200 hover:text-amber-400"
                >
                  {item.name}
                </Link>
              </div>
            );
          })}

          <div className="pt-3 border-t border-slate-800 text-xs text-amber-400">
            <a
              href="https://sites.google.com/view/baakbox/home?pli=1&authuser=0"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Buka Arsip BAAK Box Lama (Google Sites)
            </a>
          </div>
        </div>
        </>
      )}
    </header>
  );
}
