'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Pencil, AlertCircle } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  orderIndex: number;
}

export default function FaqManagerClient({
  initialFaqs,
}: {
  initialFaqs: FaqItem[];
}) {
  const router = useRouter();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('Umum');
  const [orderIndex, setOrderIndex] = useState(1);

  const openAddModal = () => {
    setQuestion('');
    setAnswer('');
    setCategory('Umum');
    setOrderIndex(initialFaqs.length + 1);
    setError('');
    setShowAddModal(true);
  };

  const openEditModal = (item: FaqItem) => {
    setEditingId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
    setCategory(item.category);
    setOrderIndex(item.orderIndex);
    setError('');
    setShowEditModal(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          answer,
          category,
          orderIndex: Number(orderIndex),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menambahkan FAQ');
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
      const res = await fetch(`/api/admin/faq/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          answer,
          category,
          orderIndex: Number(orderIndex),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui FAQ');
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

  const handleDelete = async (id: string, q: string) => {
    if (!confirm(`Hapus FAQ: "${q}"?`)) return;

    try {
      const res = await fetch(`/api/admin/faq/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert('Gagal menghapus FAQ');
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
          <Plus className="w-4 h-4" /> Tambah FAQ Baru
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-16 text-center">Urutan</th>
              <th className="w-28">Kategori</th>
              <th>Pertanyaan & Jawaban Resmi</th>
              <th className="w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {initialFaqs.map((f) => (
              <tr key={f.id}>
                <td className="text-center font-bold text-xs text-slate-500">{f.orderIndex}</td>
                <td className="font-semibold text-xs text-amber-800">{f.category}</td>
                <td>
                  <div className="font-bold text-[#0B2545] text-xs md:text-sm mb-1">{f.question}</div>
                  <div className="text-xs text-slate-600 line-clamp-2">{f.answer}</div>
                </td>
                <td className="text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => openEditModal(f)}
                      className="p-1 text-blue-600 hover:text-blue-800"
                      title="Edit FAQ"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(f.id, f.question)}
                      className="p-1 text-red-500 hover:text-red-700"
                      title="Hapus FAQ"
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

      {/* Modal Add FAQ */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Tambah Tanya Jawab (FAQ) Baru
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
                  <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Contoh: KRS, Cuti, Ijazah, Umum"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nomor Urutan</label>
                  <input
                    type="number"
                    required
                    value={orderIndex}
                    onChange={(e) => setOrderIndex(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Pertanyaan</label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Contoh: Bagaimana cara mengurus perpanjangan cuti studi?"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Jawaban Lengkap</label>
                <textarea
                  rows={4}
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Tuliskan jawaban yang rinci dan mudah dipahami..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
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
                  {loading ? 'Menyimpan...' : 'Simpan FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit FAQ */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Edit Tanya Jawab (FAQ)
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
                  <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nomor Urutan</label>
                  <input
                    type="number"
                    required
                    value={orderIndex}
                    onChange={(e) => setOrderIndex(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Pertanyaan</label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Jawaban Lengkap</label>
                <textarea
                  rows={4}
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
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
