import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { 
  Clock, 
  Coins, 
  FileText, 
  CheckSquare, 
  ListOrdered, 
  Download, 
  ExternalLink,
  AlertCircle
} from 'lucide-react';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
  });

  if (!service) {
    return {
      title: 'Layanan Tidak Ditemukan - BAAK UPY',
    };
  }

  return {
    title: `${service.title} - Layanan BAAK UPY`,
    description: service.summary,
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;

  const service = await db.service.findUnique({
    where: { slug },
    include: {
      requirements: { orderBy: { orderIndex: 'asc' } },
      procedures: { orderBy: { stepNumber: 'asc' } },
      forms: true,
    },
  });

  if (!service) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
        <Link href="/layanan" className="hover:text-slate-800">Layanan</Link> /{' '}
        <span className="text-[#0B2545] font-semibold">{service.title}</span>
      </div>

      {/* Main Title Box */}
      <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-[#0B2545] text-white text-xs font-semibold px-2.5 py-0.5 rounded-xs">
            {service.category}
          </span>
          <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs font-medium px-2 py-0.5 rounded-xs">
            Sasaran: {service.targetGroup}
          </span>
        </div>

        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          {service.title}
        </h1>

        <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
          {service.description || '[Konten perlu diperbarui oleh admin]'}
        </p>

        {/* Highlight Meta Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xs">
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="text-slate-500 text-[11px] block">Estimasi Waktu Pengerjaan:</span>
              <strong className="text-slate-800 font-semibold">{service.processingTime || '1-3 Hari Kerja'}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xs">
            <Coins className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="text-slate-500 text-[11px] block">Biaya / Tarif Administrasi:</span>
              <strong className="text-slate-800 font-semibold">{service.cost || 'Gratis'}</strong>
            </div>
          </div>
        </div>

        {service.externalFormUrl && (
          <div className="pt-2">
            <a
              href={service.externalFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs shadow-xs transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-amber-400" />
              <span>Buka Formulir / Tautan Pengajuan Online</span>
            </a>
          </div>
        )}
      </div>

      {/* Persyaratan (Requirements) */}
      <section className="bg-white border border-slate-200 p-6 md:p-8 rounded-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <CheckSquare className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-[#0B2545]">Persyaratan Berkas</h2>
        </div>

        {service.requirements.length > 0 ? (
          <ul className="space-y-2.5 text-xs md:text-sm text-slate-700">
            {service.requirements.map((req, index) => (
              <li key={req.id} className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-200 rounded-xs">
                <span className="w-5 h-5 rounded-full bg-[#0B2545] text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div>
                  <strong className="font-semibold text-slate-900">{req.title}</strong>
                  {req.description && (
                    <p className="text-slate-500 text-xs mt-0.5">{req.description}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500 italic">[Informasi persyaratan belum diperbarui oleh admin]</p>
        )}
      </section>

      {/* Prosedur Pengajuan (Step-by-step Procedures) */}
      <section className="bg-white border border-slate-200 p-6 md:p-8 rounded-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <ListOrdered className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-[#0B2545]">Alur & Tahapan Prosedur</h2>
        </div>

        {service.procedures.length > 0 ? (
          <div className="space-y-4">
            {service.procedures.map((proc) => (
              <div key={proc.id} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-[#0B2545] font-black flex items-center justify-center text-sm shrink-0 shadow-xs">
                  {proc.stepNumber}
                </div>
                <div className="flex-1 bg-slate-50 border border-slate-200 p-3.5 rounded-xs">
                  <h3 className="font-bold text-xs md:text-sm text-[#0B2545] mb-1">
                    {proc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {proc.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">[Informasi alur prosedur belum diperbarui oleh admin]</p>
        )}
      </section>

      {/* Formulir Terkait yang Dapat Diunduh */}
      <section className="bg-white border border-slate-200 p-6 md:p-8 rounded-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <FileText className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-bold text-[#0B2545]">Formulir Terkait</h2>
        </div>

        {service.forms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {service.forms.map((form) => (
              <div key={form.id} className="p-4 border border-slate-200 rounded-xs bg-slate-50 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-xs">
                    {form.code || 'FORM'}
                  </span>
                  <h3 className="font-bold text-xs md:text-sm text-slate-900 mt-1 mb-1">
                    {form.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    {form.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                  <a
                    href={form.fileUrl || form.externalUrl || '#'}
                    download
                    className="flex-1 text-center py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh Formulir (PDF)
                  </a>
                  {form.externalUrl && (
                    <a
                      href={form.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-600 hover:text-[#0B2545] border border-slate-300 rounded-xs bg-white"
                      title="Buka di BAAK Box Lama"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-600 flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xs">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Layanan ini tidak memerlukan formulir cetak terpisah. Silakan ikuti instruksi alur pada bagian prosedur di atas.
            </span>
          </div>
        )}
      </section>

      {/* Migration Notice Reference */}
      <div className="border border-amber-300 bg-amber-50 p-4 rounded-xs text-xs text-amber-900 flex items-center justify-between gap-4">
        <span>
          Butuh konfirmasi dokumen lampau untuk layanan ini? Anda dapat memeriksa arsip panduan pada <strong>BAAK Box Google Sites</strong>.
        </span>
        <a
          href="https://sites.google.com/view/baakbox/home?pli=1&authuser=0"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xs flex items-center gap-1"
        >
          BAAK Box Lama <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
