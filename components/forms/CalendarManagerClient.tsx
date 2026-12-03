'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Pencil, AlertCircle } from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

interface CalendarEventItem {
  id: string;
  academicYear: string;
  semester: string;
  eventName: string;
  startDate: Date | string;
  endDate?: Date | string | null;
  description?: string | null;
  isHighlighted: boolean;
}

export default function CalendarManagerClient({
  initialEvents,
}: {
  initialEvents: CalendarEventItem[];
}) {
  const router = useRouter();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [academicYear, setAcademicYear] = useState('2025/2026');
  const [semester, setSemester] = useState('GANJIL');
  const [eventName, setEventName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [isHighlighted, setIsHighlighted] = useState(false);

  const formatDateForInput = (d?: Date | string | null) => {
    if (!d) return '';
    const date = new Date(d);
    return date.toISOString().split('T')[0];
  };

  const openAddModal = () => {
    setAcademicYear('2025/2026');
    setSemester('GANJIL');
    setEventName('');
    setStartDate('');
    setEndDate('');
    setDescription('');
    setIsHighlighted(false);
    setError('');
    setShowAddModal(true);
  };

  const openEditModal = (evt: CalendarEventItem) => {
    setEditingId(evt.id);
    setAcademicYear(evt.academicYear);
    setSemester(evt.semester);
    setEventName(evt.eventName);
    setStartDate(formatDateForInput(evt.startDate));
    setEndDate(formatDateForInput(evt.endDate));
    setDescription(evt.description || '');
    setIsHighlighted(evt.isHighlighted);
    setError('');
    setShowEditModal(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          academicYear,
          semester,
          eventName,
          startDate,
          endDate: endDate || undefined,
          description: description || undefined,
          isHighlighted,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menambahkan agenda kalender');
        setLoading(false);
        return;
      }

      setShowAddModal(false);
      router.refresh();
    } catch {
      setError('Kesalahan jaringan');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/admin/calendar/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          academicYear,
          semester,
          eventName,
          startDate,
          endDate: endDate || undefined,
          description: description || undefined,
          isHighlighted,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui agenda kalender');
        setLoading(false);
        return;
      }

      setShowEditModal(false);
      setEditingId(null);
      router.refresh();
    } catch {
      setError('Kesalahan jaringan');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus agenda kalender "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/calendar/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert('Gagal menghapus agenda');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Agenda Kalender
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-12 text-center">No</th>
              <th className="w-28">Tahun Ajaran</th>
              <th className="w-24 text-center">Semester</th>
              <th>Nama Kegiatan</th>
              <th className="w-48">Tanggal</th>
              <th className="w-24 text-center">Sorotan</th>
              <th className="w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {initialEvents.map((evt, idx) => (
              <tr key={evt.id}>
                <td className="text-center font-bold text-xs text-slate-500">{idx + 1}</td>
                <td className="font-semibold text-xs text-slate-800">{evt.academicYear}</td>
                <td className="text-center">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-xs bg-slate-100 border border-slate-200">
                    {evt.semester}
                  </span>
                </td>
                <td>
                  <div className="font-bold text-[#0B2545] text-xs">{evt.eventName}</div>
                  <div className="text-[11px] text-slate-500">{evt.description || '-'}</div>
                </td>
                <td className="text-xs text-slate-700">
                  {formatDateIndo(evt.startDate)}
                  {evt.endDate && ` s.d ${formatDateIndo(evt.endDate)}`}
                </td>
                <td className="text-center">
                  {evt.isHighlighted ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-xs bg-amber-100 text-amber-900 border border-amber-300">
                      Krusial
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">Biasa</span>
                  )}
                </td>
                <td className="text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => openEditModal(evt)}
                      className="p-1 text-blue-600 hover:text-blue-800"
                      title="Edit Agenda"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(evt.id, evt.eventName)}
                      className="p-1 text-red-500 hover:text-red-700"
                      title="Hapus Agenda"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Add Calendar */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Tambah Agenda Kalender Akademik
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tahun Akademik</label>
                  <input
                    type="text"
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    placeholder="2025/2026"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="GANJIL">GANJIL</option>
                    <option value="GENAP">GENAP</option>
                    <option value="ANTARA">ANTARA</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Kegiatan</label>
                <input
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Contoh: Masa Pengisian KRS Semester Ganjil"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Selesai (Opsional)</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Keterangan Tambahan</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Penjelasan jadwal pelaksanaan..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isHighlighted"
                  checked={isHighlighted}
                  onChange={(e) => setIsHighlighted(e.target.checked)}
                  className="w-4 h-4 text-[#0B2545] border-slate-300 rounded-xs"
                />
                <label htmlFor="isHighlighted" className="text-slate-800 font-semibold cursor-pointer">
                  Tandai sebagai Tanggal Penting / Krusial
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Agenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Calendar */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Edit Agenda Kalender Akademik
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tahun Akademik</label>
                  <input
                    type="text"
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="GANJIL">GANJIL</option>
                    <option value="GENAP">GENAP</option>
                    <option value="ANTARA">ANTARA</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Kegiatan</label>
                <input
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Mulai</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tanggal Selesai (Opsional)</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Keterangan Tambahan</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isHighlightedEdit"
                  checked={isHighlighted}
                  onChange={(e) => setIsHighlighted(e.target.checked)}
                  className="w-4 h-4 text-[#0B2545] border-slate-300 rounded-xs"
                />
                <label htmlFor="isHighlightedEdit" className="text-slate-800 font-semibold cursor-pointer">
                  Tandai sebagai Tanggal Penting / Krusial
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
