'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { 
  Plus, 
  Clock, 
  Search, 
  Printer, 
  Trash2, 
  Pencil, 
  RefreshCw, 
  Star,
  Calendar,
  MessageSquare,
  ThumbsUp,
  AlertCircle
} from 'lucide-react';
import { formatDateIndo, formatTime } from '@/lib/utils';
import { GuestItem } from '@/components/guests/GuestBookClient';

export interface AdminGuestStats {
  totalAll: number;
  totalToday: number;
  positiveCount?: number;
  needEvalCount?: number;
  statusCompleted?: number;
  statusPending?: number;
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

export default function AdminGuestBookClient({
  initialGuests,
  initialStats,
}: {
  initialGuests: GuestItem[];
  initialStats: AdminGuestStats;
  currentUserName: string;
}) {
  const [guests, setGuests] = useState<GuestItem[]>(initialGuests);
  const [stats, setStats] = useState<AdminGuestStats>(initialStats);
  const [isPending, startTransition] = useTransition();

  // Filters
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days' | 'all'>('all');
  const [ratingFilter, setRatingFilter] = useState('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestItem | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Add Form state (Hanya Nama, Rating, Saran, dan Catatan Admin)
  const [addForm, setAddForm] = useState({
    name: '',
    purpose: '',
    notes: '',
    rating: 5,
  });
  const [addModalHoverRating, setAddModalHoverRating] = useState<number | null>(null);

  // Edit Form state
  const [editForm, setEditForm] = useState({
    name: '',
    rating: 5,
    purpose: '',
    notes: '',
  });
  const [editModalHoverRating, setEditModalHoverRating] = useState<number | null>(null);

  const refreshData = async (
    overrideDateRange = dateRange,
    overrideRating = ratingFilter,
    overrideSearch = search
  ) => {
    try {
      const params = new URLSearchParams();
      if (overrideSearch) params.append('search', overrideSearch);
      if (overrideRating !== 'ALL') params.append('rating', overrideRating);
      params.append('dateRange', overrideDateRange);

      const res = await fetch(`/api/admin/daftar-tamu?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.guests) setGuests(data.guests);
        if (data.stats) setStats(data.stats);
      }
    } catch (e) {
      console.error('Failed to refresh admin ratings', e);
    }
  };

  // Live Auto-Sync: Poll every 15 seconds to ensure user & admin are fully synchronized
  useEffect(() => {
    const timer = setInterval(() => {
      refreshData(dateRange, ratingFilter, search);
    }, 15000);
    return () => clearInterval(timer);
  }, [dateRange, ratingFilter, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      refreshData(dateRange, ratingFilter, search);
    });
  };

  // Delete Rating entry
  const handleDeleteGuest = async (id: string, name: string) => {
    if (!confirm(`Hapus data rating & saran dari "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/daftar-tamu/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setGuests((prev) => prev.filter((g) => g.id !== id));
        refreshData();
      }
    } catch (e) {
      console.error('Delete error', e);
    }
  };

  // Add Manual Rating Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const finalName = addForm.name.trim();
    const finalPurpose = addForm.purpose.trim();

    if (!finalName || !finalPurpose) {
      setErrorMsg('Harap lengkapi Nama dan Saran/Masukan.');
      return;
    }

    try {
      const res = await fetch('/api/admin/daftar-tamu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: finalName,
          nim: '-',
          phone: '',
          purpose: finalPurpose,
          rating: addForm.rating,
          notes: addForm.notes,
          status: 'SELESAI',
          studyProgram: '-',
          faculty: null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal menambahkan penilaian');
        return;
      }

      setShowAddModal(false);
      setAddForm({
        name: '',
        purpose: '',
        notes: '',
        rating: 5,
      });
      refreshData();
    } catch (err) {
      console.error(err);
      setErrorMsg('Terjadi kesalahan server saat menyimpan penilaian.');
    }
  };

  // Edit Rating & Notes Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuest) return;

    try {
      const res = await fetch(`/api/admin/daftar-tamu/${editingGuest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          rating: editForm.rating,
          purpose: editForm.purpose,
          notes: editForm.notes,
        }),
      });

      if (res.ok) {
        setShowEditModal(false);
        setEditingGuest(null);
        refreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (guest: GuestItem) => {
    setEditingGuest(guest);
    setEditForm({
      name: guest.name || '',
      rating: guest.rating ?? 5,
      purpose: guest.purpose || '',
      notes: guest.notes || '',
    });
    setEditModalHoverRating(null);
    setShowEditModal(true);
  };

  const avgNum = typeof stats.avgRating === 'number' && !isNaN(stats.avgRating)
    ? stats.avgRating
    : 5.0;
  const displayAvgRating = avgNum.toFixed(1);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div className="text-xs text-slate-500">
          Total penilaian terdata: <strong className="text-[#0B2545]">{stats.totalAll}</strong> saran • Indeks kepuasan: <strong className="text-amber-600">⭐ {displayAvgRating} / 5.0</strong>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xs transition-colors shadow-xs cursor-pointer"
            title="Cetak laporan rating & kepuasan layanan"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Rating Manual</span>
          </button>
        </div>
      </div>

      {/* 5 Cards Metrik Indikator Rating Layanan */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 print:hidden">
        {/* 1. Indeks Kepuasan Layanan */}
        <div className="bg-white border border-slate-200 p-4 rounded-xs shadow-xs flex items-center justify-between col-span-2 md:col-span-1 hover:border-[#0B2545] transition-all">
          <div>
            <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Indeks Rating</p>
            <div className="text-2xl font-bold text-amber-600 mt-1 flex items-center gap-1.5">
              <span>{displayAvgRating}</span>
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= Math.round(avgNum) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Rata-rata dari 5.0 bintang</p>
          </div>
          <div className="w-9 h-9 rounded-xs bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
          </div>
        </div>

        {/* 2. Total Semua Saran */}
        <div className="bg-white border border-slate-200 p-4 rounded-xs shadow-xs flex items-center justify-between hover:border-[#0B2545] transition-all">
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Saran</p>
            <p className="text-2xl font-bold text-[#0B2545] mt-1">{stats.totalAll}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Semua penilaian masuk</p>
          </div>
          <div className="w-9 h-9 rounded-xs bg-slate-100 text-[#0B2545] flex items-center justify-center font-bold">
            <MessageSquare className="w-4 h-4" />
          </div>
        </div>

        {/* 3. Saran Hari Ini */}
        <div className="bg-white border border-slate-200 p-4 rounded-xs shadow-xs flex items-center justify-between hover:border-[#0B2545] transition-all">
          <div>
            <p className="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Hari Ini</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{stats.totalToday}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Penilaian tanggal ini</p>
          </div>
          <div className="w-9 h-9 rounded-xs bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <Calendar className="w-4 h-4" />
          </div>
        </div>

        {/* 4. Rating Positif (4-5 Bintang) */}
        <div className="bg-white border border-slate-200 p-4 rounded-xs shadow-xs flex items-center justify-between hover:border-[#0B2545] transition-all">
          <div>
            <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Puas (4–5 ★)</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.positiveCount ?? stats.totalAll}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Penilaian positif layanan</p>
          </div>
          <div className="w-9 h-9 rounded-xs bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <ThumbsUp className="w-4 h-4" />
          </div>
        </div>

        {/* 5. Perlu Evaluasi (1-3 Bintang) */}
        <div className="bg-white border border-slate-200 p-4 rounded-xs shadow-xs flex items-center justify-between hover:border-[#0B2545] transition-all">
          <div>
            <p className="text-[11px] font-bold text-rose-800 uppercase tracking-wider">Evaluasi (1–3 ★)</p>
            <p className="text-2xl font-bold text-rose-700 mt-1">{stats.needEvalCount ?? 0}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Masukan perbaikan</p>
          </div>
          <div className="w-9 h-9 rounded-xs bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 p-3 rounded-xs shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 print:hidden">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama atau isi saran & masukan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-16 py-1.5 text-xs border border-slate-300 rounded-xs outline-none focus:border-[#0B2545] focus:ring-1 focus:ring-[#0B2545] bg-white"
          />
          <button
            type="submit"
            className="absolute right-1 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-[#0B2545] hover:bg-[#133E70] text-white text-[11px] font-bold rounded-xs cursor-pointer transition-colors"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date range filter */}
          <div className="inline-flex rounded-xs border border-slate-300 p-0.5 bg-slate-100 text-xs">
            <button
              onClick={() => {
                setDateRange('today');
                startTransition(() => refreshData('today', ratingFilter, search));
              }}
              className={`px-2.5 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                dateRange === 'today' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-600'
              }`}
            >
              Hari Ini
            </button>
            <button
              onClick={() => {
                setDateRange('7days');
                startTransition(() => refreshData('7days', ratingFilter, search));
              }}
              className={`px-2.5 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                dateRange === '7days' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-600'
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => {
                setDateRange('30days');
                startTransition(() => refreshData('30days', ratingFilter, search));
              }}
              className={`px-2.5 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                dateRange === '30days' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-600'
              }`}
            >
              30 Hari
            </button>
            <button
              onClick={() => {
                setDateRange('all');
                startTransition(() => refreshData('all', ratingFilter, search));
              }}
              className={`px-2.5 py-1 rounded-xs font-semibold transition-colors cursor-pointer ${
                dateRange === 'all' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-slate-600'
              }`}
            >
              Semua
            </button>
          </div>

          {/* Rating Star Filter */}
          <select
            value={ratingFilter}
            onChange={(e) => {
              const val = e.target.value;
              setRatingFilter(val);
              startTransition(() => refreshData(dateRange, val, search));
            }}
            className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-xs bg-white text-slate-700 outline-none focus:border-[#0B2545] cursor-pointer"
          >
            <option value="ALL">Semua Rating Bintang</option>
            <option value="5">⭐ 5 Bintang (Sangat Puas)</option>
            <option value="4">⭐ 4 Bintang (Puas)</option>
            <option value="3">⭐ 3 Bintang (Cukup Puas)</option>
            <option value="2">⭐ 2 Bintang (Kurang Puas)</option>
            <option value="1">⭐ 1 Bintang (Tidak Puas)</option>
          </select>

          <button
            onClick={() => startTransition(() => refreshData(dateRange, ratingFilter, search))}
            className="p-1.5 text-slate-600 hover:text-[#0B2545] rounded-xs border border-slate-300 hover:bg-slate-100 cursor-pointer"
            title="Segarkan data rating"
          >
            <RefreshCw className={`w-4 h-4 ${isPending ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Table - Formal Academic Table Styling */}
      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-12 text-center">No</th>
              <th className="w-36">Waktu Penilaian</th>
              <th className="w-56">Nama</th>
              <th className="w-36 text-center">Rating Kepuasan</th>
              <th>Saran & Masukan</th>
              <th className="w-64">Catatan Evaluasi Admin</th>
              <th className="w-20 text-center print:hidden">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {guests.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                  <Star className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-sm text-slate-600">Tidak ada data rating & saran layanan.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Penilaian dan saran yang dikirim pada halaman Rating Layanan otomatis muncul di sini.
                  </p>
                </td>
              </tr>
            ) : (
              guests.map((g, idx) => {
                const starVal = g.rating ?? 5;

                return (
                  <tr key={g.id}>
                    {/* No */}
                    <td className="text-center font-bold text-xs text-slate-500">
                      {idx + 1}
                    </td>

                    {/* Waktu */}
                    <td className="text-xs">
                      <div className="font-semibold text-slate-800">
                        {formatDateIndo(g.visitDate)}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {formatTime(g.visitDate)}
                      </div>
                    </td>

                    {/* Nama */}
                    <td>
                      <div className="font-bold text-[#0B2545] text-xs md:text-sm">{g.name}</div>
                    </td>

                    {/* Rating Kepuasan */}
                    <td className="text-center">
                      <div className="inline-flex flex-col items-center gap-1">
                        <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-xs text-amber-800 font-bold text-xs">
                          <span>{starVal} / 5</span>
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        </div>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-xs ${
                            starVal >= 4
                              ? 'text-emerald-800 bg-emerald-50 border border-emerald-200'
                              : starVal === 3
                              ? 'text-amber-800 bg-amber-50 border border-amber-200'
                              : 'text-rose-800 bg-rose-50 border border-rose-200'
                          }`}
                        >
                          {RATING_LABELS[starVal] || 'Sangat Puas'}
                        </span>
                      </div>
                    </td>

                    {/* Saran & Masukan */}
                    <td className="text-xs">
                      <div className="font-medium text-slate-800 leading-relaxed">{g.purpose}</div>
                    </td>

                    {/* Catatan Evaluasi Admin */}
                    <td className="text-xs">
                      {g.notes ? (
                        <p className="text-slate-600 italic line-clamp-2">
                          &ldquo;{g.notes}&rdquo;
                        </p>
                      ) : (
                        <span className="text-slate-400 italic">-</span>
                      )}
                    </td>

                    {/* Actions: Edit & Delete */}
                    <td className="text-center print:hidden">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openEditModal(g)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                          title="Edit Rating & Saran"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteGuest(g.id, g.name)}
                          className="p-1 text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                          title="Hapus Data Rating"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Tambah Rating Manual */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Input Rating & Saran Manual
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-3">
                {/* Rating Pelayanan BAAK */}
                <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block font-bold text-[#0B2545] text-xs">
                      Rating Kepuasan Layanan (Bintang) <span className="text-red-500">*</span>
                    </label>
                    <span className="font-bold text-amber-800 text-xs">
                      ⭐ {addForm.rating} / 5 ({RATING_LABELS[addForm.rating]})
                    </span>
                  </div>
                  <div 
                    className="flex items-center gap-1.5"
                    onMouseLeave={() => setAddModalHoverRating(null)}
                  >
                    {[1, 2, 3, 4, 5].map((s) => {
                      const cur = addModalHoverRating !== null ? addModalHoverRating : addForm.rating;
                      return (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setAddModalHoverRating(s)}
                          onClick={() => setAddForm({ ...addForm, rating: s })}
                          className="p-1 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 pointer-events-none ${
                              cur >= s
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Nama */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan Nama..."
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xs outline-none focus:border-[#0B2545] focus:ring-1 focus:ring-[#0B2545]"
                  />
                </div>

                {/* Saran & Masukan */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Saran & Masukan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tuliskan saran atau masukan terkait pelayanan BAAK..."
                    value={addForm.purpose}
                    onChange={(e) => setAddForm({ ...addForm, purpose: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xs outline-none focus:border-[#0B2545] focus:ring-1 focus:ring-[#0B2545]"
                  />
                </div>

                {/* Catatan Evaluasi Admin */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Catatan Evaluasi Admin (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Catatan tindak lanjut atau evaluasi internal..."
                    value={addForm.notes}
                    onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-xs outline-none focus:border-[#0B2545]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xs cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs cursor-pointer transition-colors"
                >
                  Simpan Rating
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Rating & Saran */}
      {showEditModal && editingGuest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-md w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Edit Rating & Saran Layanan
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xs outline-none focus:border-[#0B2545]"
                />
              </div>

              {/* Edit Rating Bintang */}
              <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-[#0B2545] text-xs">Rating Kepuasan</label>
                  <span className="font-bold text-amber-800 text-xs">
                    ⭐ {editForm.rating} / 5 ({RATING_LABELS[editForm.rating]})
                  </span>
                </div>
                <div
                  className="flex items-center gap-1.5"
                  onMouseLeave={() => setEditModalHoverRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((s) => {
                    const cur = editModalHoverRating !== null ? editModalHoverRating : editForm.rating;
                    return (
                      <button
                        key={s}
                        type="button"
                        onMouseEnter={() => setEditModalHoverRating(s)}
                        onClick={() => setEditForm({ ...editForm, rating: s })}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 pointer-events-none ${
                            cur >= s
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Saran & Masukan</label>
                <textarea
                  rows={3}
                  required
                  value={editForm.purpose}
                  onChange={(e) => setEditForm({ ...editForm, purpose: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xs outline-none focus:border-[#0B2545]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan Evaluasi / Tindak Lanjut Admin</label>
                <textarea
                  rows={3}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-xs outline-none focus:border-[#0B2545]"
                  placeholder="Catatan evaluasi atau tindak lanjut atas saran yang masuk..."
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xs cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs cursor-pointer transition-colors"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
