'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Trash2,
  Pencil,
  Download,
  AlertCircle,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Search,
  Filter
} from 'lucide-react';
import { formatDateIndo } from '@/lib/utils';

interface AccreditationItem {
  id: string;
  level: 'UNIVERSITAS' | 'PRODI';
  faculty?: string | null;
  studyProgram: string;
  degree?: string | null;
  grade: 'UNGGUL' | 'A' | 'BAIK_SEKALI' | 'B' | 'BAIK';
  skNumber: string;
  validUntil: string | Date;
  certificateUrl?: string | null;
  isPublished: boolean;
  createdAt?: string | Date;
}

export default function AdminAccreditationClient({
  initialAccreditations,
}: {
  initialAccreditations: AccreditationItem[];
}) {
  const router = useRouter();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('semua');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [level, setLevel] = useState<'UNIVERSITAS' | 'PRODI'>('PRODI');
  const [faculty, setFaculty] = useState('FKIP');
  const [studyProgram, setStudyProgram] = useState('');
  const [degree, setDegree] = useState('S1');
  const [grade, setGrade] = useState<'UNGGUL' | 'A' | 'BAIK_SEKALI' | 'B' | 'BAIK'>('UNGGUL');
  const [skNumber, setSkNumber] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [certificateUrl, setCertificateUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  // Upload states
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');

  const openAddModal = () => {
    setLevel('PRODI');
    setFaculty('FKIP');
    setStudyProgram('');
    setDegree('S1');
    setGrade('UNGGUL');
    setSkNumber('');
    setValidUntil('');
    setCertificateUrl('');
    setIsPublished(true);
    setError('');
    setUploadSuccess('');
    setShowAddModal(true);
  };

  const openEditModal = (item: AccreditationItem) => {
    setEditingId(item.id);
    setLevel(item.level);
    setFaculty(item.faculty || 'FKIP');
    setStudyProgram(item.studyProgram);
    setDegree(item.degree || 'S1');
    setGrade(item.grade);
    setSkNumber(item.skNumber);

    const dateStr = item.validUntil
      ? new Date(item.validUntil).toISOString().split('T')[0]
      : '';
    setValidUntil(dateStr);

    setCertificateUrl(item.certificateUrl || '');
    setIsPublished(item.isPublished);
    setError('');
    setUploadSuccess('');
    setShowEditModal(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setUploadSuccess('');

    try {
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengunggah sertifikat');
        setUploading(false);
        return;
      }

      setCertificateUrl(data.url);
      setUploadSuccess(`Sertifikat "${data.fileName}" berhasil diunggah!`);
    } catch {
      setError('Terjadi kesalahan saat mengunggah sertifikat');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/accreditation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level,
          faculty: level === 'UNIVERSITAS' ? 'UPY' : faculty,
          studyProgram,
          degree: level === 'UNIVERSITAS' ? 'Institusi' : degree,
          grade,
          skNumber,
          validUntil,
          certificateUrl: certificateUrl || undefined,
          isPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menambahkan data akreditasi');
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
      const res = await fetch(`/api/admin/accreditation/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level,
          faculty: level === 'UNIVERSITAS' ? 'UPY' : faculty,
          studyProgram,
          degree: level === 'UNIVERSITAS' ? 'Institusi' : degree,
          grade,
          skNumber,
          validUntil,
          certificateUrl: certificateUrl || undefined,
          isPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui data akreditasi');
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
    if (!confirm(`Hapus data akreditasi untuk "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/accreditation/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert('Gagal menghapus data akreditasi');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  // Filtering
  const filteredList = initialAccreditations.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      item.studyProgram.toLowerCase().includes(q) ||
      item.skNumber.toLowerCase().includes(q) ||
      item.grade.toLowerCase().includes(q) ||
      (item.faculty && item.faculty.toLowerCase().includes(q));

    if (!matchQuery) return false;

    if (selectedFilter === 'semua') return true;
    if (selectedFilter === 'UNIVERSITAS') return item.level === 'UNIVERSITAS';
    return item.faculty === selectedFilter;
  });

  const filterOptions = [
    { label: 'Semua', value: 'semua' },
    { label: 'Institusi (Universitas)', value: 'UNIVERSITAS' },
    { label: 'FKIP', value: 'FKIP' },
    { label: 'FST', value: 'FST' },
    { label: 'FEB', value: 'FEB' },
    { label: 'FP', value: 'FP' },
  ];

  const getGradeBadge = (g: string) => {
    if (g === 'UNGGUL' || g === 'A') {
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    }
    if (g === 'BAIK_SEKALI' || g === 'B') {
      return 'bg-amber-100 text-amber-800 border border-amber-300';
    }
    return 'bg-slate-100 text-slate-800 border border-slate-300';
  };

  return (
    <div className="space-y-6">
      {/* Search & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari prodi, nomor SK..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto text-xs">
            <span className="text-slate-400 text-xs flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" />
            </span>
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSelectedFilter(opt.value)}
                className={`px-2.5 py-1 rounded-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFilter === opt.value
                    ? 'bg-[#0B2545] text-white'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> Tambah Akreditasi Baru
        </button>
      </div>

      {/* Table of Accreditations */}
      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-12 text-center">No</th>
              <th className="w-24 text-center">Tingkat / Fak</th>
              <th>Program Studi / Institusi</th>
              <th className="w-20 text-center">Jenjang</th>
              <th className="w-28 text-center">Peringkat</th>
              <th className="w-60">Nomor SK Akreditasi</th>
              <th className="w-32">Berlaku Sampai</th>
              <th className="w-24 text-center">Status</th>
              <th className="w-24 text-center">Sertifikat</th>
              <th className="w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.length > 0 ? (
              filteredList.map((item, idx) => (
                <tr key={item.id}>
                  <td className="text-center font-bold text-xs text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="text-center font-bold text-xs text-[#0B2545]">
                    {item.level === 'UNIVERSITAS' ? (
                      <span className="bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded-xs border border-blue-200 text-[10px]">
                        UNIVERSITAS
                      </span>
                    ) : (
                      <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-xs border border-slate-200 text-[10px]">
                        {item.faculty || 'PRODI'}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="font-bold text-xs md:text-sm text-slate-900">
                      {item.studyProgram}
                    </div>
                  </td>
                  <td className="text-center font-semibold text-xs text-slate-700">
                    {item.degree || '-'}
                  </td>
                  <td className="text-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-xs ${getGradeBadge(item.grade)}`}>
                      {item.grade.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="font-mono text-xs text-slate-700">
                    {item.skNumber}
                  </td>
                  <td className="text-xs text-slate-700 whitespace-nowrap">
                    {formatDateIndo(item.validUntil)}
                  </td>
                  <td className="text-center">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-xs ${
                        item.isPublished
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {item.isPublished ? 'Publik' : 'Draft'}
                    </span>
                  </td>
                  <td className="text-center">
                    {item.certificateUrl ? (
                      <a
                        href={item.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-[#0B2545] hover:text-white text-slate-800 text-[11px] font-semibold rounded-xs border border-slate-300 transition-colors"
                        title="Unduh Salinan Sertifikat"
                      >
                        <Download className="w-3 h-3" /> PDF
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </td>
                  <td className="text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1 text-blue-600 hover:text-blue-800"
                        title="Edit Akreditasi"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.studyProgram)}
                        className="p-1 text-red-500 hover:text-red-700"
                        title="Hapus Akreditasi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="text-center py-6 text-slate-500 text-xs">
                  Tidak ada data akreditasi yang sesuai pencarian.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL ADD ACCREDITATION ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
                Tambah Data Akreditasi Baru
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

            {uploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Tingkat Akreditasi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={level}
                    onChange={(e) => {
                      const newLevel = e.target.value as 'UNIVERSITAS' | 'PRODI';
                      setLevel(newLevel);
                      if (newLevel === 'UNIVERSITAS') {
                        setStudyProgram('Universitas PGRI Yogyakarta');
                        setFaculty('UPY');
                        setDegree('Institusi');
                      } else {
                        setStudyProgram('');
                        setFaculty('FKIP');
                        setDegree('S1');
                      }
                    }}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="PRODI">Program Studi</option>
                    <option value="UNIVERSITAS">Institusi (Universitas)</option>
                  </select>
                </div>

                {level === 'PRODI' ? (
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Fakultas <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={faculty}
                      onChange={(e) => setFaculty(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                    >
                      <option value="FKIP">FKIP</option>
                      <option value="FST">FST (Sains & Teknologi)</option>
                      <option value="FEB">FEB (Bisnis & Ekonomi)</option>
                      <option value="FP">FP (Pertanian)</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Entitas</label>
                    <input
                      type="text"
                      disabled
                      value="UPY Pusat"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xs bg-slate-100 text-slate-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">
                    Nama Program Studi / Institusi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    placeholder="Contoh: Informatika / Universitas PGRI Yogyakarta"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Jenjang</label>
                  <select
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    disabled={level === 'UNIVERSITAS'}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="D3">D3</option>
                    <option value="Profesi">Profesi</option>
                    <option value="Institusi">Institusi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Peringkat Akreditasi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="UNGGUL">UNGGUL</option>
                    <option value="BAIK_SEKALI">BAIK SEKALI</option>
                    <option value="BAIK">BAIK</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Masa Berlaku Hingga <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nomor SK Akreditasi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={skNumber}
                  onChange={(e) => setSkNumber(e.target.value)}
                  placeholder="Contoh: 054/SK/LAM-INFOKOM/Ak/S/III/2023"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs font-mono focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* Upload Certificate File */}
              <div className="border border-dashed border-slate-300 p-3 rounded-xs bg-slate-50 space-y-2">
                <label className="block text-slate-700 font-semibold">
                  Unggah Salinan Sertifikat Akreditasi (PDF/Gambar)
                </label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{uploading ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  <span className="text-[11px] text-slate-500 truncate">
                    {certificateUrl ? certificateUrl : 'Belum ada berkas dipilih'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Atau Masukkan Tautan / URL Berkas Sertifikat
                </label>
                <input
                  type="text"
                  value={certificateUrl}
                  onChange={(e) => setCertificateUrl(e.target.value)}
                  placeholder="/documents/akreditasi/sertifikat_institusi_upy.pdf"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="addIsPublished"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded-xs text-[#0B2545] focus:ring-[#0B2545]"
                />
                <label htmlFor="addIsPublished" className="text-slate-700 font-medium cursor-pointer">
                  Tampilkan di website publik (Published)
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
                  disabled={loading || uploading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Akreditasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL EDIT ACCREDITATION ================= */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
                Edit Data Akreditasi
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

            {uploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Tingkat Akreditasi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={level}
                    onChange={(e) => {
                      const newLevel = e.target.value as 'UNIVERSITAS' | 'PRODI';
                      setLevel(newLevel);
                      if (newLevel === 'UNIVERSITAS') {
                        setFaculty('UPY');
                        setDegree('Institusi');
                      } else {
                        setFaculty('FKIP');
                        setDegree('S1');
                      }
                    }}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="PRODI">Program Studi</option>
                    <option value="UNIVERSITAS">Institusi (Universitas)</option>
                  </select>
                </div>

                {level === 'PRODI' ? (
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Fakultas <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={faculty}
                      onChange={(e) => setFaculty(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                    >
                      <option value="FKIP">FKIP</option>
                      <option value="FST">FST (Sains & Teknologi)</option>
                      <option value="FEB">FEB (Bisnis & Ekonomi)</option>
                      <option value="FP">FP (Pertanian)</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Entitas</label>
                    <input
                      type="text"
                      disabled
                      value="UPY Pusat"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xs bg-slate-100 text-slate-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">
                    Nama Program Studi / Institusi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={studyProgram}
                    onChange={(e) => setStudyProgram(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Jenjang</label>
                  <select
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    disabled={level === 'UNIVERSITAS'}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="D3">D3</option>
                    <option value="Profesi">Profesi</option>
                    <option value="Institusi">Institusi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Peringkat Akreditasi <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="UNGGUL">UNGGUL</option>
                    <option value="BAIK_SEKALI">BAIK SEKALI</option>
                    <option value="BAIK">BAIK</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Masa Berlaku Hingga <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nomor SK Akreditasi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={skNumber}
                  onChange={(e) => setSkNumber(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs font-mono focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* Upload Certificate File */}
              <div className="border border-dashed border-slate-300 p-3 rounded-xs bg-slate-50 space-y-2">
                <label className="block text-slate-700 font-semibold">
                  Ganti / Unggah Berkas Sertifikat (PDF/Gambar)
                </label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{uploading ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  <span className="text-[11px] text-slate-500 truncate">
                    {certificateUrl ? certificateUrl : 'Belum ada berkas dipilih'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Atau Masukkan Tautan / URL Berkas Sertifikat
                </label>
                <input
                  type="text"
                  value={certificateUrl}
                  onChange={(e) => setCertificateUrl(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editIsPublished"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded-xs text-[#0B2545] focus:ring-[#0B2545]"
                />
                <label htmlFor="editIsPublished" className="text-slate-700 font-medium cursor-pointer">
                  Tampilkan di website publik (Published)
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
                  disabled={loading || uploading}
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
