'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Send, CheckCircle2, Star, ExternalLink } from 'lucide-react';

export default function ContactFormClient({
  whatsappNumber = '6289607670806',
  whatsappDisplay = '+62 896-0767-0806',
}: {
  whatsappNumber?: string;
  whatsappDisplay?: string;
}) {
  const [name, setName] = useState('');
  const [nimOrInstansi, setNimOrInstansi] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage) return;

    const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '') || '6289607670806';
    const text =
      `Halo BAAK Universitas PGRI Yogyakarta,\n\n` +
      `Nama: ${trimmedName}\n` +
      `NIM / Instansi: ${nimOrInstansi.trim() || '-'}\n\n` +
      `Pertanyaan / Pesan:\n${trimmedMessage}`;

    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    setLastWaUrl(waUrl);
    setSubmitted(true);

    // On mobile browsers (Android/iOS), direct navigation reliably triggers the native WhatsApp app intent
    // without being blocked by mobile popup blockers. On desktop, open a new tab with fallback.
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

    if (isMobile) {
      window.location.href = waUrl;
    } else {
      const popup = window.open(waUrl, '_blank');
      if (popup) {
        popup.opener = null;
      } else {
        window.location.href = waUrl;
      }
    }
  };

  return (
    <div className="bg-white border border-slate-200 p-6 rounded-xs space-y-4 shadow-xs">
      <h2 className="text-base font-bold text-[#0B2545] border-b border-slate-200 pb-2 flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-emerald-600" />
        Kirim Pertanyaan / Bantuan
      </h2>
      <p className="text-xs text-slate-600 leading-relaxed">
        Mahasiswa atau instansi luar dapat mengirimkan pertanyaan administrasi akademik langsung ke WhatsApp resmi BAAK (<strong>{whatsappDisplay}</strong>).
      </p>

      {submitted ? (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xs space-y-3 text-xs text-emerald-900">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Mengarahkan ke WhatsApp BAAK!</span>
          </div>
          <p className="leading-relaxed text-[11px] text-slate-700">
            WhatsApp telah dibuka menuju nomor <strong>{whatsappDisplay}</strong> dengan pesan yang sudah Anda tulis. Silakan tekan tombol kirim pada aplikasi WhatsApp Anda.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-2">
            {lastWaUrl && (
              <a
                href={lastWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xs transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setLastWaUrl('');
                setName('');
                setNimOrInstansi('');
                setMessage('');
              }}
              className="px-3 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-semibold rounded-xs cursor-pointer transition-colors"
            >
              Tulis Pesan Baru
            </button>
            <Link
              href="/daftar-tamu"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold rounded-xs transition-colors"
            >
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
              Beri Rating &amp; Saran
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama Anda"
              className="w-full px-3 py-2 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">NIM / Instansi</label>
            <input
              type="text"
              value={nimOrInstansi}
              onChange={(e) => setNimOrInstansi(e.target.value)}
              placeholder="NIM mahasiswa atau nama instansi"
              className="w-full px-3 py-2 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              Pesan Pertanyaan <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan kendala atau pertanyaan Anda secara rinci..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Kirim Pesan via WhatsApp
          </button>
        </form>
      )}
    </div>
  );
}
