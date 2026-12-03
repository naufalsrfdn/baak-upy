'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, User, AlertCircle, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Autentikasi gagal.');
        setLoading(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Terjadi kendala jaringan saat menghubungi server.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-300 p-8 rounded-xs shadow-xs space-y-6">
        {/* Branding header */}
        <div className="text-center space-y-2">
          <div className="relative w-16 h-16 mx-auto">
            <Image
              src="/images/logo-upy-emblem.png"
              alt="Logo Resmi UPY"
              width={64}
              height={64}
              className="object-contain w-full h-full"
              priority
            />
          </div>
          <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
            UNIVERSITAS PGRI YOGYAKARTA
          </div>
          <h1 className="text-xl font-bold text-[#0B2545]">
            Portal Administrasi BAAK
          </h1>
          <p className="text-xs text-slate-500">
            Masuk untuk mengelola layanan, formulir, pengumuman, dan kalender akademik.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Email Administrator</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="baak@upy.ac.id"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Kata Sandi</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold text-xs rounded-xs transition-colors shadow-xs disabled:opacity-50"
          >
            {loading ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
          </button>
        </form>


        <div className="pt-2 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0B2545]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Beranda Utama
          </Link>
        </div>
      </div>
    </div>
  );
}
