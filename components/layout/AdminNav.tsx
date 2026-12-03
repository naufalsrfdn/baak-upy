'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Bell,
  Newspaper,
  Calendar,
  HelpCircle,
  Settings,
  LogOut,
  ExternalLink,
  Star,
  ShieldCheck,
  GraduationCap
} from 'lucide-react';

export default function AdminNav({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  const navItems = [
    { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { title: 'Rating & Ulasan Layanan', href: '/admin/daftar-tamu', icon: Star },
    { title: 'Layanan Akademik', href: '/admin/services', icon: FolderKanban },
    { title: 'Formulir & Dokumen', href: '/admin/forms', icon: FileText },
    { title: 'Maba & Alumni', href: '/admin/maba-alumni', icon: GraduationCap },
    { title: 'Akreditasi', href: '/admin/accreditation', icon: ShieldCheck },
    { title: 'Pengumuman', href: '/admin/announcements', icon: Bell },
    { title: 'Berita BAAK', href: '/admin/news', icon: Newspaper },
    { title: 'Kalender Akademik', href: '/admin/calendar', icon: Calendar },
    { title: 'FAQ', href: '/admin/faq', icon: HelpCircle },
    { title: 'Pengaturan Portal', href: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="w-full md:w-64 md:h-screen md:sticky md:top-0 bg-[#0B2545] text-slate-200 border-r border-slate-700 flex flex-col justify-between shrink-0 md:overflow-y-auto z-20">
      <div>
        {/* Admin Brand */}
        <div className="p-4 border-b border-slate-700/80">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="relative w-9 h-9 shrink-0">
              <Image
                src="/images/logo-upy-emblem.png"
                alt="Logo Resmi UPY"
                width={36}
                height={36}
                className="object-contain w-full h-full"
              />
            </div>
            <div>
              <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                PANEL KONTROL BAAK
              </div>
              <div className="font-bold text-xs text-white leading-tight">
                Universitas PGRI Yogyakarta
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-400">
            Login: <span className="text-slate-200 font-medium">{userName}</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xs text-xs font-medium transition-colors ${isActive
                    ? 'bg-amber-500 text-[#0B2545] font-bold'
                    : 'text-slate-300 hover:bg-[#133E70] hover:text-white'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom utility */}
      <div className="p-3 border-t border-slate-700/80 space-y-1 text-xs">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-1.5 text-slate-300 hover:text-white hover:bg-[#133E70] rounded-xs transition-colors"
        >
          <span>Lihat Website Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-1.5 text-red-300 hover:text-red-100 hover:bg-red-950/40 rounded-xs transition-colors text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Keluar (Logout)
        </button>
      </div>
    </aside>
  );
}
