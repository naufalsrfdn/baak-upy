import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import db from '@/lib/db/prisma';
import { 
  ExternalLink, 
  ShieldCheck,
  GraduationCap
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pojok Alumni - BAAK Universitas PGRI Yogyakarta',
  description: 'Layanan administrasi bagi alumni UPY: legalisir ijazah & transkrip, verifikasi instansi kerja, SKPI, dan perbaikan data PDDIKTI.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PojokAlumniPage() {
  const contents = await db.alumniContent.findMany({
    where: { isPublished: true },
    orderBy: { orderIndex: 'asc' },
  });

  const alumniServices = [
    { title: 'Legalisir Ijazah & Transkrip', href: '/layanan/legalisir', desc: 'Pengesahan salinan dokumen akademik stempel basah' },
    { title: 'Verifikasi Ijazah untuk Instansi', href: '/layanan/verifikasi-ijazah', desc: 'Konfirmasi keabsahan dokumen kelulusan untuk BUMN/perusahaan' },
    { title: 'Surat Ket. Ijazah Hilang/Rusak', href: '/download?q=hilang', desc: 'Penerbitan surat keterangan pengganti dokumen yang musnah' },
    { title: 'Perbaikan Data PDDIKTI', href: '/layanan/perbaikan-data', desc: 'Fasilitasi ralat nama, TTL, atau NIK di pangkalan data Dikti' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
          <span className="text-[#0B2545] font-semibold">Pojok Alumni</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Pojok Alumni Universitas PGRI Yogyakarta
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          Pusat pelayanan administrasi dokumen kelulusan, legalisir, surat keterangan pengganti, dan verifikasi instansi.
        </p>
      </div>

      {/* Hero Wisuda & Alumni Banner */}
      <div className="bg-[#0B2545] text-white p-6 md:p-8 rounded-xs border-l-4 border-amber-500 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" /> Ikatan Alumni Universitas PGRI Yogyakarta
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-bold text-white">
            Pelayanan Administrasi Pasca Kelulusan & Legalisir
          </h2>
          <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
            BAAK UPY senantiasa melayani para lulusan untuk kebutuhan legalisasi ijazah, transkrip nilai, penerbitan surat keterangan pengganti, pengesahan SKPI, dan verifikasi dokumen bagi instansi maupun dunia kerja.
          </p>
        </div>
        <div className="md:col-span-4 hidden md:block">
          <div className="relative h-40 w-full rounded-xs overflow-hidden border border-slate-700">
            <Image
              src="/images/wisuda-upy-2026.jpg"
              alt="Wisuda Sarjana & Magister UPY"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Quick Alumni Service Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {alumniServices.map((svc) => (
          <Link
            key={svc.title}
            href={svc.href}
            className="p-4 bg-white border border-slate-200 hover:border-[#0B2545] rounded-xs shadow-xs transition-all group"
          >
            <ShieldCheck className="w-5 h-5 text-amber-600 mb-2 group-hover:text-[#0B2545]" />
            <h3 className="font-bold text-xs md:text-sm text-[#0B2545] mb-1">
              {svc.title}
            </h3>
            <p className="text-[11px] text-slate-500 leading-snug">
              {svc.desc}
            </p>
          </Link>
        ))}
      </div>

      {/* Detailed Alumni Information Sections */}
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

      {/* External Portals for Alumni */}
      <section className="bg-slate-100 border border-slate-200 p-6 rounded-xs space-y-4">
        <h3 className="text-sm md:text-base font-bold text-[#0B2545] border-b border-slate-300 pb-2">
          Tautan Eksternal Khusus Alumni
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="https://pddikti.kemdikbud.go.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 bg-white border border-slate-200 rounded-xs flex items-center justify-between hover:border-[#0B2545] transition-colors"
          >
            <div>
              <div className="font-bold text-xs text-[#0B2545]">Pangkalan Data PDDIKTI Kemendikbudristek</div>
              <div className="text-[11px] text-slate-500">Cek status nomor ijazah nasional (PIN) dan data kelulusan mandiri</div>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
          </a>

          <a
            href="https://tracerstudy.upy.ac.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 bg-white border border-slate-200 rounded-xs flex items-center justify-between hover:border-[#0B2545] transition-colors"
          >
            <div>
              <div className="font-bold text-xs text-[#0B2545]">Portal Tracer Study Alumni UPY</div>
              <div className="text-[11px] text-slate-500">Pelacakan kiprah lulusan dan evaluasi kualitas pendidikan universitas</div>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
          </a>
        </div>
      </section>
    </div>
  );
}
