import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import { Calendar, AlertCircle, Download, ArrowLeft, Paperclip, ExternalLink } from 'lucide-react';
import { formatDateIndo, parseAttachments } from '@/lib/utils';

interface AnnouncementDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: AnnouncementDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const ann = await db.announcement.findUnique({
    where: { slug },
  });

  if (!ann) return { title: 'Pengumuman Tidak Ditemukan' };

  return {
    title: `${ann.title} - BAAK UPY`,
    description: ann.summary,
  };
}

export default async function AnnouncementDetailPage({ params }: AnnouncementDetailProps) {
  const { slug } = await params;

  const ann = await db.announcement.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!ann) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/informasi/pengumuman"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B2545]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Daftar Pengumuman
        </Link>
      </div>

      {/* Article Container */}
      <article className="bg-white border border-slate-200 p-6 md:p-10 rounded-xs space-y-6">
        <header className="space-y-3 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {ann.isImportant && (
              <span className="bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded-xs text-[10px] flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Penting
              </span>
            )}
            <span className="font-semibold text-amber-800">
              {ann.category?.name || 'Akademik'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Dipublikasikan: {formatDateIndo(ann.publishedAt)}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545] leading-tight">
            {ann.title}
          </h1>
        </header>

        {/* Content Body */}
        <div className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
          {ann.content}
        </div>

        {/* Attachment Section */}
        {(() => {
          const attachments = parseAttachments(ann.attachmentUrl, ann.attachmentName);
          if (attachments.length === 0) return null;

          return (
            <div className="mt-8 pt-6 border-t border-slate-200 space-y-2.5">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-amber-600" />
                <span>Lampiran</span>
              </div>

              <div className="space-y-2">
                {attachments.map((att, idx) => {
                  const isExternal = att.url.startsWith('http://') || att.url.startsWith('https://');
                  const label = att.name && att.name.trim() && att.name !== 'Dokumen_Pengumuman_Resmi.pdf'
                    ? att.name
                    : (attachments.length > 1 ? `Lampiran ${idx + 1}` : 'Lampiran');

                  return (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xs flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Paperclip className="w-4 h-4 text-[#0B2545] shrink-0" />
                        <span className="font-semibold text-xs text-slate-900 truncate">
                          {label}
                        </span>
                      </div>
                      <a
                        href={att.url}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        download={!isExternal}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-semibold rounded-xs transition-colors shadow-xs shrink-0"
                      >
                        {isExternal ? (
                          <ExternalLink className="w-3.5 h-3.5" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        Unduh
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Footer info */}
        <footer className="pt-6 border-t border-slate-200 text-xs text-slate-500">
          <p>
            Diterbitkan secara resmi oleh: <strong>Biro Administrasi Akademik (BAAK) Universitas PGRI Yogyakarta</strong>.
          </p>
        </footer>
      </article>
    </div>
  );
}
