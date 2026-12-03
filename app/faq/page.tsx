import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import FaqAccordionList from '@/components/content/FaqAccordionList';

export const metadata: Metadata = {
  title: 'Tanya Jawab (FAQ) - BAAK Universitas PGRI Yogyakarta',
  description: 'Jawaban atas pertanyaan seputar waktu layanan BAAK, alur pengisian KRS, cuti akademik, legalisir, dan verifikasi ijazah.',
};

export const revalidate = 60;

export default async function FaqPage() {
  const faqs = await db.fAQ.findMany({
    where: { isPublished: true },
    orderBy: { orderIndex: 'asc' },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
          <span className="text-[#0B2545] font-semibold">FAQ</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Pertanyaan Sering Diajukan (FAQ)
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          Kumpulan jawaban resmi atas kendala dan pertanyaan umum mahasiswa serta alumni mengenai layanan administrasi BAAK UPY.
        </p>
      </div>

      {/* Accordion Component */}
      <FaqAccordionList initialFaqs={faqs} />
    </div>
  );
}
