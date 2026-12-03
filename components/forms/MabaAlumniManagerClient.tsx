'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  AlertCircle,
  BookOpen,
  GraduationCap,
  Search,
  CheckCircle2,
} from 'lucide-react';

interface ContentItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  orderIndex: number;
  isPublished: boolean;
}

const MABA_CATEGORIES = ['KRS', 'REGISTRASI', 'PEDOMAN', 'KAMUS', 'INFO'];
const ALUMNI_CATEGORIES = ['VERIFIKASI', 'LEGALISIR', 'SKPI', 'PDDIKTI', 'KARTU', 'TRANSKRIP', 'INFO'];

export default function MabaAlumniManagerClient({
  initialMaba,
  initialAlumni,
}: {
  initialMaba: ContentItem[];
  initialAlumni: ContentItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'maba' | 'alumni'>('maba');
  const [mabaList, setMabaList] = useState<ContentItem[]>(initialMaba);
  const [alumniList, setAlumniList] = useState<ContentItem[]>(initialAlumni);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal & CRUD states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('KRS');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [orderIndex, setOrderIndex] = useState(1);
  const [isPublished, setIsPublished] = useState(true);

  useEffect(() => {
    setMabaList(initialMaba);
  }, [initialMaba]);

  useEffect(() => {
    setAlumniList(initialAlumni);
  }, [initialAlumni]);

  const currentList = activeTab === 'maba' ? mabaList : alumniList;
  const currentCategories = activeTab === 'maba' ? MABA_CATEGORIES : ALUMNI_CATEGORIES;
  const publicBasePath = activeTab === 'maba' ? '/maba' : '/alumni';
  const apiBasePath = activeTab === 'maba' ? '/api/admin/maba' : '/api/admin/alumni';

  const filteredList = currentList.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setCategory(activeTab === 'maba' ? 'KRS' : 'VERIFIKASI');
    setSummary('');
    setContent('');
    setOrderIndex(currentList.length + 1);
    setIsPublished(true);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (item: ContentItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setSummary(item.summary);
    setContent(item.content);
    setOrderIndex(item.orderIndex ?? 0);
    setIsPublished(item.isPublished);
    setError('');
    setShowModal(true);
  };

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const url = editingId ? `${apiBasePath}/${editingId}` : apiBasePath;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          summary,
          content,
          orderIndex: Number(orderIndex) || 0,
          isPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan panduan');
        setLoading(false);
        return;
      }

      if (data.item) {
        const updateList = (prev: ContentItem[]) => {
          const next = editingId
            ? prev.map((it) => (it.id === editingId ? data.item : it))
            : [...prev, data.item];
          return next.sort((a, b) => a.orderIndex - b.orderIndex);
        };

        if (activeTab === 'maba') setMabaList(updateList);
        else setAlumniList(updateList);
      }

      setShowModal(false);
      setEditingId(null);
      showToast(
        editingId
          ? `Konten ${activeTab === 'maba' ? 'Mahasiswa Baru' : 'Alumni'} berhasil diperbarui.`
          : `Konten ${activeTab === 'maba' ? 'Mahasiswa Baru' : 'Alumni'} berhasil ditambahkan.`
      );
      router.refresh();
    } catch {
      setError('Kesalahan jaringan saat menghubungi server');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!confirm(`Hapus panduan "${itemTitle}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    try {
      const res = await fetch(`${apiBasePath}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (activeTab === 'maba') {
          setMabaList((prev) => prev.filter((it) => it.id !== id));
        } else {
          setAlumniList((prev) => prev.filter((it) => it.id !== id));
        }
        showToast(`Panduan "${itemTitle}" berhasil dihapus.`);
        router.refresh();
      } else {
        alert('Gagal menghapus panduan');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="inline-flex rounded-xs border border-slate-300 bg-white p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('maba');
              setSearchQuery('');
            }}
            className={`px-3.5 py-2 rounded-xs text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'maba'
                ? 'bg-[#0B2545] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Pojok Mahasiswa Baru ({mabaList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('alumni');
              setSearchQuery('');
            }}
            className={`px-3.5 py-2 rounded-xs text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'alumni'
                ? 'bg-[#0B2545] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Pojok Alumni UPY ({alumniList.length})</span>
          </button>
        </div>

        <Link
          href={publicBasePath}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-[#0B2545] border border-slate-300 text-xs font-semibold rounded-xs transition-colors"
        >
          <span>Lihat Halaman Publik ({activeTab === 'maba' ? 'Maba' : 'Alumni'})</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Search & Add Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari panduan ${activeTab === 'maba' ? 'Mahasiswa Baru' : 'Alumni'}...`}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xs bg-white focus:border-[#0B2545] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Panduan {activeTab === 'maba' ? 'Maba' : 'Alumni'}</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-16 text-center">Urutan</th>
              <th>Judul Panduan &amp; Ringkasan</th>
              <th className="w-32 text-center">Kategori</th>
              <th className="w-24 text-center">Status</th>
              <th className="w-28 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-xs text-slate-400">
                  Belum ada konten panduan untuk kategori ini.
                </td>
              </tr>
            ) : (
              filteredList.map((item) => (
                <tr key={item.id}>
                  <td className="text-center font-mono font-bold text-xs text-slate-600">
                    #{item.orderIndex}
                  </td>
                  <td>
                    <div className="font-bold text-[#0B2545] text-xs md:text-sm">
                      {item.title}
                    </div>
                    <div className="text-slate-500 text-xs mt-0.5 line-clamp-2">
                      {item.summary}
                    </div>
                  </td>
                  <td className="text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs bg-amber-50 text-amber-800 border border-amber-200">
                      {item.category}
                    </span>
                  </td>
                  <td className="text-center">
                    {item.isPublished ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Publik
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs bg-slate-100 text-slate-500 border border-slate-200">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <Link
                        href={`${publicBasePath}#${item.slug}`}
                        target="_blank"
                        className="p-1 text-slate-500 hover:text-[#0B2545]"
                        title="Lihat di halaman publik"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1 text-blue-600 hover:text-blue-800 cursor-pointer"
                        title="Edit Panduan"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                        title="Hapus Panduan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-2xl w-full p-6 space-y-4 shadow-lg max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                {editingId ? 'Edit' : 'Tambah'} Panduan {activeTab === 'maba' ? 'Mahasiswa Baru' : 'Alumni UPY'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none cursor-pointer"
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

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Judul Panduan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    activeTab === 'maba'
                      ? 'Contoh: Panduan Aktivasi Akun SYNTHESIS & KRS Semester 1'
                      : 'Contoh: Prosedur Legalisir Ijazah & Transkrip Online'
                  }
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    {currentCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nomor Urut Tampil</label>
                  <input
                    type="number"
                    min={0}
                    value={orderIndex}
                    onChange={(e) => setOrderIndex(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none font-mono"
                  />
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="accent-[#0B2545] w-4 h-4 cursor-pointer"
                    />
                    <span>Tampilkan di Publik</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Ringkasan Singkat <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ringkasan 1-2 kalimat yang juga tampil di kotak Beranda..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Isi Lengkap Panduan <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={8}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tuliskan tahapan, persyaratan, atau informasi lengkap di sini..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3.5 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Panduan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
