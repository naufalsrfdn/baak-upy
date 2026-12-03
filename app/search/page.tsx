import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { 
  Search, 
  FileText, 
  HelpCircle, 
  Download 
} from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';
import { Service, Form, Announcement, News, FAQ } from '@prisma/client';

export const metadata: Metadata = {
  title: 'Pencarian Terpadu - BAAK Universitas PGRI Yogyakarta',
  description: 'Pencarian layanan akademik, formulir, pengumuman, berita, dan tanya jawab di BAAK UPY.',
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() || '';

  let services: Service[] = [];
  let forms: Form[] = [];
  let announcements: Announcement[] = [];
  let news: News[] = [];
  let faqs: FAQ[] = [];

  if (query.length >= 2) {
    [services, forms, announcements, news, faqs] = await Promise.all([
      db.service.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query } },
            { summary: { contains: query } },
            { description: { contains: query } },
          ],
        },
        take: 5,
      }),
      db.form.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query } },
            { code: { contains: query } },
            { description: { contains: query } },
          ],
        },
        take: 8,
      }),
      db.announcement.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query } },
            { summary: { contains: query } },
          ],
        },
        take: 5,
      }),
      db.news.findMany({
        where: {
          isPublished: true,
          OR: [
            { title: { contains: query } },
            { summary: { contains: query } },
          ],
        },
        take: 5,
      }),
      db.fAQ.findMany({
        where: {
          isPublished: true,
          OR: [
            { question: { contains: query } },
            { answer: { contains: query } },
          ],
        },
        take: 5,
      }),
    ]);
  }

  const totalResults =
    services.length + forms.length + announcements.length + news.length + faqs.length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header & Search Bar */}
      <div className="border-b border-slate-200 pb-6 space-y-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
            <span className="text-[#0B2545] font-semibold">Pencarian</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
            Pencarian Layanan & Informasi BAAK
          </h1>
          <p className="text-xs md:text-sm text-slate-600 mt-1">
            Temukan layanan akademik, formulir resmi, pengumuman, berita kegiatan, atau jawaban FAQ.
          </p>
        </div>

        <form method="GET" action="/search" className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Ketik kata kunci (contoh: KRS, Cuti, SKL, Yudisium, Legalisir, PDDIKTI)..."
              className="w-full pl-11 pr-4 py-2.5 text-sm border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white shadow-xs"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold text-xs rounded-xs transition-colors shadow-xs"
          >
            Cari
          </button>
        </form>

        {query && (
          <div className="text-xs text-slate-500">
            Ditemukan <strong>{totalResults}</strong> hasil untuk pencarian &ldquo;<strong>{query}</strong>&rdquo;
          </div>
        )}
      </div>

      {query.length < 2 ? (
        <div className="p-8 text-center bg-white border border-slate-200 rounded-xs text-xs text-slate-500 space-y-2">
          <p className="font-semibold text-slate-700">Silakan masukkan minimal 2 karakter kata kunci.</p>
          <p>Contoh pencarian populer: <em>Formulir Yudisium, Cuti Akademik, Legalisir Ijazah, Verifikasi</em>.</p>
        </div>
      ) : totalResults === 0 ? (
        <div className="p-8 text-center bg-white border border-slate-200 rounded-xs text-xs text-slate-500 space-y-2">
          <p className="font-semibold text-slate-700">Tidak ada informasi yang cocok dengan kata kunci &ldquo;{query}&rdquo;.</p>
          <p>Coba gunakan kata kunci yang lebih umum atau periksa arsip dokumen pada halaman Download.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Layanan Hasil */}
          {services.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-[#0B2545] uppercase tracking-wider border-b border-slate-200 pb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-600" />
                Layanan Akademik ({services.length})
              </h2>
              <div className="space-y-2">
                {services.map((svc) => (
                  <div key={svc.id} className="p-4 bg-white border border-slate-200 rounded-xs hover:border-[#0B2545]">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#0B2545]">{svc.category}</span>
                      <span className="text-slate-500 text-[11px]">{svc.processingTime}</span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 mb-1">
                      <Link href={`/layanan/${svc.slug}`} className="hover:underline">
                        {svc.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{svc.summary}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Formulir Hasil */}
          {forms.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-[#0B2545] uppercase tracking-wider border-b border-slate-200 pb-1.5 flex items-center gap-1.5">
                <Download className="w-4 h-4 text-amber-600" />
                Formulir Resmi BAAK ({forms.length})
              </h2>
              <div className="space-y-2">
                {forms.map((f) => (
                  <div key={f.id} className="p-3 bg-white border border-slate-200 rounded-xs flex items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-xs mr-2">
                        {f.code}
                      </span>
                      <strong className="text-xs text-slate-900">{f.title}</strong>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{f.description}</p>
                    </div>
                    <a
                      href={f.fileUrl || f.externalUrl || '#'}
                      download
                      className="shrink-0 px-3 py-1 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs"
                    >
                      Unduh PDF
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Pengumuman Hasil */}
          {announcements.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-[#0B2545] uppercase tracking-wider border-b border-slate-200 pb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-600" />
                Pengumuman BAAK ({announcements.length})
              </h2>
              <div className="space-y-2">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-3 bg-white border border-slate-200 rounded-xs">
                    <span className="text-[10px] text-slate-500 block mb-0.5">
                      {formatDateIndo(ann.publishedAt)}
                    </span>
                    <h3 className="font-bold text-xs text-slate-900">
                      <Link href={`/informasi/pengumuman/${ann.slug}`} className="hover:underline text-[#0B2545]">
                        {ann.title}
                      </Link>
                    </h3>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQ Hasil */}
          {faqs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-[#0B2545] uppercase tracking-wider border-b border-slate-200 pb-1.5 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                Tanya Jawab (FAQ) ({faqs.length})
              </h2>
              <div className="space-y-2">
                {faqs.map((faq) => (
                  <div key={faq.id} className="p-3 bg-white border border-slate-200 rounded-xs">
                    <div className="font-bold text-xs text-[#0B2545] mb-1">
                      {faq.question}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
