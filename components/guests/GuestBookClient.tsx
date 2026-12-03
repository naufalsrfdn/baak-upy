'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  User,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';

export interface GuestItem {
  id: string;
  name: string;
  nim?: string;
  studyProgram?: string | null;
  faculty?: string | null;
  phone?: string | null;
  purpose: string;
  rating?: number | null;
  notes?: string | null;
  status?: string | null;
  visitDate: string;
  createdAt?: string;
}

export interface GuestStats {
  totalToday?: number;
  totalAll?: number;
  avgRating?: number;
  ratingCount?: number;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Tidak Puas',
  2: 'Kurang Puas',
  3: 'Cukup Puas',
  4: 'Puas',
  5: 'Sangat Puas',
};

export default function GuestBookClient({
  initialGuests = [],
  initialStats,
}: {
  initialGuests?: GuestItem[];
  initialStats: GuestStats;
}) {
  const [stats, setStats] = useState<GuestStats>(initialStats);

  // Form State (Hanya Nama, Rating, dan Saran)
  const [formData, setFormData] = useState({
    name: '',
    purpose: '',
    rating: 5,
  });
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedGuest, setSubmittedGuest] = useState<GuestItem | null>(null);

  // Safe average rating display
  const numAvg = typeof stats?.avgRating === 'number' && !isNaN(stats.avgRating)
    ? stats.avgRating 
    : (Number(stats?.avgRating) || 5.0);
  const displayAvg = !isNaN(numAvg) && numAvg > 0 ? numAvg.toFixed(1) : '5.0';

  // Handle form submission
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const finalName = formData.name.trim();
    const finalPurpose = formData.purpose.trim();
    const selectedRating = Math.max(1, Math.min(5, Number(formData.rating) || 5));

    if (!finalName) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }
    if (!finalPurpose) {
      setFormError('Saran atau masukan layanan wajib dituliskan.');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        name: finalName,
        nim: '-',
        phone: '',
        purpose: finalPurpose,
        rating: selectedRating,
        studyProgram: '-',
        faculty: '',
      };

      const res = await fetch('/api/daftar-tamu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();

      if (!res.ok) {
        setFormError(resData.error || 'Gagal menyimpan penilaian layanan.');
        setFormSubmitting(false);
        return;
      }

      setSubmittedGuest(resData.guest);

      // Update statistics
      if (resData.stats) {
        setStats(resData.stats);
      } else {
        setStats((prev) => {
          const total = (prev.totalAll || 0) + 1;
          const currentAvg = typeof prev.avgRating === 'number' ? prev.avgRating : (Number(prev.avgRating) || 5);
          const updatedAvg = Number(((currentAvg * (total - 1) + selectedRating) / total).toFixed(1));
          return {
            ...prev,
            totalToday: (prev.totalToday || 0) + 1,
            totalAll: total,
            avgRating: updatedAvg,
            ratingCount: (prev.ratingCount || 0) + 1,
          };
        });
      }

      // Reset form
      setFormData({
        name: '',
        purpose: '',
        rating: 5,
      });
      setHoverRating(null);
    } catch (err) {
      console.error(err);
      setFormError('Terjadi gangguan koneksi internet. Silakan coba lagi.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const activeRating = hoverRating !== null ? hoverRating : formData.rating;

  return (
    <div className="space-y-6">
      {/* Summary Statistics (Seragam rounded-xs khas portal UPY) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 1. Indeks Kepuasan Layanan */}
        <div className="bg-white p-5 rounded-xs border border-slate-200 shadow-xs flex items-center justify-between hover:border-[#0B2545] transition-all">
          <div>
            <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
              Indeks Kepuasan Layanan
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-bold text-[#0B2545]">{displayAvg}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(numAvg)
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Skala 1 – 5 bintang ({stats.ratingCount ?? 0} penilaian masuk)
            </div>
          </div>
          <div className="w-11 h-11 rounded-xs bg-amber-50 text-amber-600 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
        </div>

        {/* 2. Total Penilaian & Saran */}
        <div className="bg-white p-5 rounded-xs border border-slate-200 shadow-xs flex items-center justify-between hover:border-[#0B2545] transition-all">
          <div>
            <div className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
              Total Saran & Penilaian
            </div>
            <div className="text-3xl font-bold text-[#0B2545] mt-1">
              {stats.totalAll ?? 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Partisipasi evaluasi layanan BAAK Kampus Pusat UPY
            </div>
          </div>
          <div className="w-11 h-11 rounded-xs bg-slate-100 text-[#0B2545] flex items-center justify-center font-bold">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* FORM PENGISIAN RATING & SARAN */}
      <div>
        {submittedGuest ? (
          <div className="bg-white rounded-xs border border-slate-200 shadow-xs p-8 text-center py-10 space-y-5 animate-in fade-in duration-300 max-w-xl mx-auto">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#0B2545]">
                Terima Kasih, {submittedGuest.name}!
              </h2>
              <p className="text-slate-600 text-xs max-w-md mx-auto">
                Rating dan saran Anda terhadap pelayanan Biro Administrasi Akademik (BAAK) Universitas PGRI Yogyakarta telah berhasil tersimpan.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xs p-4 text-left text-xs space-y-2.5 max-w-md mx-auto shadow-xs">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-slate-500">Rating Kepuasan:</span>
                <div className="flex items-center gap-1 font-bold text-amber-700">
                  <span className="mr-1">
                    {submittedGuest.rating || 5} / 5 ({RATING_LABELS[submittedGuest.rating || 5]})
                  </span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= (submittedGuest.rating || 5)
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Nama:</span>
                <span className="font-bold text-slate-800">{submittedGuest.name}</span>
              </div>
              <div className="flex justify-between pt-0.5 gap-4">
                <span className="text-slate-500 shrink-0">Saran & Masukan:</span>
                <span className="font-medium text-slate-800 text-right">{submittedGuest.purpose}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubmittedGuest(null)}
                className="px-5 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs transition-colors cursor-pointer shadow-xs"
              >
                Beri Rating & Saran Lagi
              </button>
            </div>
          </div>
        ) : (
          /* Desktop Split Layout (Formulir di kiri, Informasi Loket & Privasi di kanan) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Formulir Pengisian (7 Kolom) */}
            <div className="bg-white rounded-xs border border-slate-200 shadow-xs p-6 sm:p-8 lg:col-span-7">
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="border-b border-slate-200 pb-3">
                  <h2 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    <span>Formulir Rating & Saran Layanan</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Silakan berikan penilaian bintang serta saran atau masukan Anda untuk pelayanan BAAK UPY.
                  </p>
                </div>

                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2 rounded-xs text-xs font-medium">
                    {formError}
                  </div>
                )}

                <div className="space-y-4">
                  {/* 1. Rating Pelayanan BAAK */}
                  <div className="bg-amber-50/50 border border-amber-200 p-3.5 rounded-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block font-bold text-[#0B2545] text-xs uppercase tracking-wider">
                        Rating Kepuasan Layanan <span className="text-red-500">*</span>
                      </label>
                      <span className="font-bold text-amber-800 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded-xs text-xs">
                        ⭐ {activeRating} / 5 — {RATING_LABELS[activeRating]}
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-2"
                      onMouseLeave={() => setHoverRating(null)}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setHoverRating(s)}
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, rating: s }));
                            setHoverRating(null);
                          }}
                          className="p-1.5 hover:scale-110 transition-transform cursor-pointer rounded-xs hover:bg-amber-100/60"
                          title={`${s} Bintang - ${RATING_LABELS[s]}`}
                        >
                          <Star
                            className={`w-6 h-6 pointer-events-none ${
                              activeRating >= s
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Nama */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-amber-600" />
                      <span>Nama</span> <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan nama Anda..."
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs md:text-sm border border-slate-300 rounded-xs outline-none focus:border-[#0B2545] focus:ring-1 focus:ring-[#0B2545] bg-white"
                    />
                  </div>

                  {/* 3. Saran & Masukan Layanan */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                      <span>Saran & Masukan</span> <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Tuliskan saran, ulasan, atau masukan Anda untuk peningkatan pelayanan BAAK UPY..."
                      value={formData.purpose}
                      onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                      className="w-full px-3 py-2 text-xs md:text-sm border border-slate-300 rounded-xs outline-none focus:border-[#0B2545] focus:ring-1 focus:ring-[#0B2545] bg-white"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="w-full py-2.5 px-4 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs md:text-sm font-bold rounded-xs shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                  >
                    {formSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Mengirim Penilaian...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-amber-400" />
                        <span>Kirim Rating & Saran</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Sidebar Informasi & Jam Layanan Loket BAAK (5 Kolom) */}
            <div className="space-y-4 lg:col-span-5">
              {/* Waktu Pelayanan Loket BAAK */}
              <div className="bg-white p-5 rounded-xs border border-slate-200 shadow-xs space-y-3">
                <div className="border-b border-slate-100 pb-2">
                  <h3 className="font-bold text-[#0B2545] text-xs uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    Waktu Pelayanan Loket BAAK
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Jadwal operasional pelayanan administrasi akademik
                  </p>
                </div>
                <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span>Senin – Kamis:</span>
                    <strong className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded-xs font-mono">08.00 – 16.00 WIB</strong>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span>Jumat:</span>
                    <strong className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded-xs font-mono">08.00 – 15.30 WIB</strong>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span>Istirahat:</span>
                    <span className="text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-xs border border-amber-200">12.00 – 13.00 WIB</span>
                  </div>
                  <div className="flex items-start gap-2 pt-1 text-slate-500">
                    <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>Gedung A Lt. 1 Sayap Kanan Kampus Pusat Universitas PGRI Yogyakarta</span>
                  </div>
                </div>
              </div>

              {/* Evaluasi Mutu Layanan */}
              <div className="bg-white p-5 rounded-xs border border-slate-200 shadow-xs space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Komitmen Evaluasi Mutu Layanan</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  Setiap penilaian bintang dan saran yang Anda kirimkan sangat berarti bagi kami dan digunakan secara berkala untuk evaluasi serta peningkatan mutu pelayanan administrasi akademik BAAK UPY.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
