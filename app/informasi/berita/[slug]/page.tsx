import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

interface NewsDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const news = await db.news.findUnique({
    where: { slug },
  });

  if (!news) return { title: 'Berita Tidak Ditemukan' };

  return {
    title: `${news.title} - Berita BAAK UPY`,
    description: news.summary,
  };
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params;

  const news = await db.news.findUnique({
    where: { slug },
    include: { author: true, category: true },
  });

  if (!news) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Back link */}
      <div>
        <Link
          href="/informasi/berita"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar Berita
        </Link>
      </div>

      {/* Main Article */}
      <article className="bg-white border border-slate-200 p-6 md:p-10 rounded-xs space-y-6">
        <header className="space-y-3 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-xs border border-amber-200">
              {news.category?.name || 'Kegiatan'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDateIndo(news.publishedAt)}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {news.author?.name || 'Humas BAAK UPY'}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545] leading-tight">
            {news.title}
          </h1>

          <p className="text-xs md:text-sm text-slate-600 italic">
            {news.summary}
          </p>
        </header>

        {news.coverImage && (
          <div className="rounded-xs overflow-hidden border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={news.coverImage}
              alt={news.title}
              className="w-full max-h-[440px] object-cover"
            />
          </div>
        )}

        {/* Content */}
        <div className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
          {news.content}
        </div>

        {/* Footer */}
        <footer className="pt-6 border-t border-slate-200 text-xs text-slate-500">
          <p>
            Sumber: <strong>Biro Administrasi Akademik (BAAK) - Universitas PGRI Yogyakarta</strong>
          </p>
        </footer>
      </article>
    </div>
  );
}
