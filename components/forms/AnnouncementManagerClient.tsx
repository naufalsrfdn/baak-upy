'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Trash2, Pencil, ExternalLink, AlertCircle, Paperclip } from 'lucide-react';
import { formatDateIndo, parseAttachments } from '@/lib/utils';

interface AnnouncementItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content?: string | null;
  publishedAt: Date | string;
  isImportant: boolean;
  categoryId?: string | null;
  attachmentName?: string | null;
  attachmentUrl?: string | null;
  category?: { name: string } | null;
}

interface CategoryItem {
  id: string;
  name: string;
}

export default function AnnouncementManagerClient({
  initialAnnouncements,
  categories,
}: {
  initialAnnouncements: AnnouncementItem[];
  categories: CategoryItem[];
}) {
  const router = useRouter();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [attachments, setAttachments] = useState<Array<{ name: string; url: string }>>([]);

  const addAttachment = () => {
    setAttachments((prev) => [...prev, { name: '', url: '' }]);
  };

  const updateAttachment = (index: number, field: 'name' | 'url', value: string) => {
    setAttachments((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const openAddModal = () => {
    setTitle('');
    setSummary('');
    setContent('');
    setIsImportant(false);
    setCategoryId(categories[0]?.id || '');
    setAttachments([]);
    setError('');
    setShowAddModal(true);
  };

  const openEditModal = (item: AnnouncementItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setContent(item.content || '');
    setIsImportant(item.isImportant);
    setCategoryId(item.categoryId || categories[0]?.id || '');
    setAttachments(parseAttachments(item.attachmentUrl, item.attachmentName));
    setError('');
    setShowEditModal(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const cleanAttachments = attachments
        .map((a) => ({ name: a.name.trim(), url: a.url.trim() }))
        .filter((a) => a.url.length > 0);

      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          summary,
          content,
          isImportant,
          categoryId: categoryId || undefined,
          attachments: cleanAttachments,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menambahkan pengumuman');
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
      const cleanAttachments = attachments
        .map((a) => ({ name: a.name.trim(), url: a.url.trim() }))
        .filter((a) => a.url.length > 0);

      const res = await fetch(`/api/admin/announcements/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          summary,
          content,
          isImportant,
          categoryId: categoryId || undefined,
          attachments: cleanAttachments,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui pengumuman');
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
    if (!confirm(`Hapus pengumuman "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/announcements/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert('Gagal menghapus pengumuman');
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
          <Plus className="w-4 h-4" /> Buat Pengumuman Baru
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-12 text-center">No</th>
              <th>Judul Pengumuman</th>
              <th className="w-36">Kategori</th>
              <th className="w-32">Tanggal Terbit</th>
              <th className="w-24 text-center">Status</th>
              <th className="w-28 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {initialAnnouncements.map((ann, idx) => (
              <tr key={ann.id}>
                <td className="text-center font-bold text-xs text-slate-500">
                  {idx + 1}
                </td>
                <td>
                  <div className="font-bold text-[#0B2545] text-xs md:text-sm flex items-center gap-2">
                    <span>{ann.title}</span>
                    {(() => {
                      const atts = parseAttachments(ann.attachmentUrl, ann.attachmentName);
                      if (atts.length === 0) return null;
                      return (
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-1.5 py-0.2 rounded-xs shrink-0"
                          title={`${atts.length} Lampiran`}
                        >
                          <Paperclip className="w-2.5 h-2.5" />
                          {atts.length}
                        </span>
                      );
                    })()}
                  </div>
                  <div className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                    {ann.summary}
                  </div>
                </td>
                <td className="text-xs font-semibold text-slate-700">
                  {ann.category?.name || 'Umum'}
                </td>
                <td className="text-xs text-slate-600">
                  {formatDateIndo(ann.publishedAt)}
                </td>
                <td className="text-center">
                  {ann.isImportant ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs bg-red-100 text-red-800 border border-red-300">
                      Penting
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-xs bg-slate-100 text-slate-600">
                      Normal
                    </span>
                  )}
                </td>
                <td className="text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <Link
                      href={`/informasi/pengumuman/${ann.slug}`}
                      target="_blank"
                      className="p-1 text-slate-500 hover:text-[#0B2545]"
                      title="Lihat Halaman Publik"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => openEditModal(ann)}
                      className="p-1 text-blue-600 hover:text-blue-800"
                      title="Edit Pengumuman"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(ann.id, ann.title)}
                      className="p-1 text-red-500 hover:text-red-700"
                      title="Hapus Pengumuman"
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

      {/* Modal Tambah Pengumuman */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Buat Pengumuman Akademik Baru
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
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Pengumuman</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Jadwal Pembayaran SPP dan KRS Semester Genap 2025/2026"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Ringkasan Singkat</label>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ringkasan isi berita untuk kartu halaman depan"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Isi Lengkap Pengumuman</label>
                <textarea
                  rows={5}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tuliskan isi pengumuman lengkap secara terstruktur..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* Bagian Lampiran Berkas */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-700 font-semibold flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-amber-600" />
                    <span>Lampiran Berkas / Tautan (Bisa Tambah Banyak)</span>
                  </label>
                  <button
                    type="button"
                    onClick={addAttachment}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0B2545] font-semibold text-[11px] rounded-xs border border-slate-300 transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Tambah Lampiran
                  </button>
                </div>

                {attachments.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2.5 rounded-xs border border-dashed border-slate-200 text-center">
                    Belum ada lampiran. Klik &quot;+ Tambah Lampiran&quot; jika pengumuman ini memiliki berkas atau tautan unduhan (Google Drive, link foto, dokumen PDF, dsb).
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-xs space-y-2 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] text-slate-700">
                            Lampiran #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            className="text-red-500 hover:text-red-700 text-[11px] flex items-center gap-0.5"
                            title="Hapus lampiran ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <input
                              type="text"
                              value={att.name}
                              onChange={(e) => updateAttachment(idx, 'name', e.target.value)}
                              placeholder="Nama Lampiran (Contoh: Link Foto, Berkas SK)"
                              className="w-full px-2.5 py-1 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none text-xs bg-white"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              required
                              value={att.url}
                              onChange={(e) => updateAttachment(idx, 'url', e.target.value)}
                              placeholder="URL Unduhan (https://... atau /uploads/...)"
                              className="w-full px-2.5 py-1 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none text-xs bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isImportant"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                  className="w-4 h-4 text-[#0B2545] border-slate-300 rounded-xs"
                />
                <label htmlFor="isImportant" className="text-slate-800 font-semibold cursor-pointer">
                  Tandai sebagai Pengumuman Penting (Prioritas Tinggi)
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
                  {loading ? 'Menyimpan...' : 'Terbitkan Pengumuman'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Pengumuman */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Edit Pengumuman Akademik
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
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Pengumuman</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Ringkasan Singkat</label>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Isi Lengkap Pengumuman</label>
                <textarea
                  rows={5}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* Bagian Lampiran Berkas */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-700 font-semibold flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-amber-600" />
                    <span>Lampiran Berkas / Tautan (Bisa Tambah Banyak)</span>
                  </label>
                  <button
                    type="button"
                    onClick={addAttachment}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0B2545] font-semibold text-[11px] rounded-xs border border-slate-300 transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Tambah Lampiran
                  </button>
                </div>

                {attachments.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2.5 rounded-xs border border-dashed border-slate-200 text-center">
                    Belum ada lampiran. Klik &quot;+ Tambah Lampiran&quot; jika pengumuman ini memiliki berkas atau tautan unduhan (Google Drive, link foto, dokumen PDF, dsb).
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-xs space-y-2 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] text-slate-700">
                            Lampiran #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            className="text-red-500 hover:text-red-700 text-[11px] flex items-center gap-0.5"
                            title="Hapus lampiran ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <input
                              type="text"
                              value={att.name}
                              onChange={(e) => updateAttachment(idx, 'name', e.target.value)}
                              placeholder="Nama Lampiran (Contoh: Link Foto, Berkas SK)"
                              className="w-full px-2.5 py-1 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none text-xs bg-white"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              required
                              value={att.url}
                              onChange={(e) => updateAttachment(idx, 'url', e.target.value)}
                              placeholder="URL Unduhan (https://... atau /uploads/...)"
                              className="w-full px-2.5 py-1 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none text-xs bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isImportantEdit"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                  className="w-4 h-4 text-[#0B2545] border-slate-300 rounded-xs"
                />
                <label htmlFor="isImportantEdit" className="text-slate-800 font-semibold cursor-pointer">
                  Tandai sebagai Pengumuman Penting (Prioritas Tinggi)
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
