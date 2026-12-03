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
  FileText,
  BookOpen,
  Search,
  ExternalLink
} from 'lucide-react';

interface FormItem {
  id: string;
  code?: string | null;
  title: string;
  description: string;
  targetAudience: string;
  fileUrl?: string | null;
  externalUrl?: string | null;
  instructions?: string | null;
  serviceId?: string | null;
  service?: { title: string } | null;
}

interface DocumentItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  description?: string | null;
  fileUrl: string;
  fileName?: string | null;
  fileSize?: string | null;
  isPublished: boolean;
  createdAt?: string | Date;
}

interface ServiceItem {
  id: string;
  title: string;
}

export default function FormManagerClient({
  initialForms,
  services,
  initialDocuments = [],
}: {
  initialForms: FormItem[];
  services: ServiceItem[];
  initialDocuments?: DocumentItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'forms' | 'documents'>('forms');

  // Search states
  const [searchFormQuery, setSearchFormQuery] = useState('');
  const [searchDocQuery, setSearchDocQuery] = useState('');

  // ---------------- FORM MODAL & CRUD STATES ----------------
  const [showAddFormModal, setShowAddFormModal] = useState(false);
  const [showEditFormModal, setShowEditFormModal] = useState(false);
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const [formCode, setFormCode] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formTargetAudience, setFormTargetAudience] = useState('MAHASISWA');
  const [formServiceId, setFormServiceId] = useState('');
  const [formFileUrl, setFormFileUrl] = useState('');
  const [formExternalUrl, setFormExternalUrl] = useState('');
  const [formInstructions, setFormInstructions] = useState('');
  const [formUploading, setFormUploading] = useState(false);
  const [formUploadSuccess, setFormUploadSuccess] = useState('');

  // ---------------- DOCUMENT MODAL & CRUD STATES ----------------
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [showEditDocModal, setShowEditDocModal] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState('');

  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Pedoman');
  const [docDescription, setDocDescription] = useState('');
  const [docFileUrl, setDocFileUrl] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [docFileSize, setDocFileSize] = useState('');
  const [docIsPublished, setDocIsPublished] = useState(true);
  const [docUploading, setDocUploading] = useState(false);
  const [docUploadSuccess, setDocUploadSuccess] = useState('');

  // ---------------- FORM HANDLERS ----------------
  const openAddFormModal = () => {
    setFormCode('');
    setFormTitle('');
    setFormDescription('');
    setFormTargetAudience('MAHASISWA');
    setFormServiceId('');
    setFormFileUrl('');
    setFormExternalUrl('');
    setFormInstructions('');
    setFormError('');
    setFormUploadSuccess('');
    setShowAddFormModal(true);
  };

  const openEditFormModal = (f: FormItem) => {
    setEditingFormId(f.id);
    setFormCode(f.code || '');
    setFormTitle(f.title);
    setFormDescription(f.description);
    setFormTargetAudience(f.targetAudience);
    setFormServiceId(f.serviceId || '');
    setFormFileUrl(f.fileUrl || '');
    setFormExternalUrl(f.externalUrl || '');
    setFormInstructions(f.instructions || '');
    setFormError('');
    setFormUploadSuccess('');
    setShowEditFormModal(true);
  };

  const handleFormFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormUploading(true);
    setFormError('');
    setFormUploadSuccess('');

    try {
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal mengunggah berkas');
        setFormUploading(false);
        return;
      }

      setFormFileUrl(data.url);
      setFormUploadSuccess(`Berkas "${data.fileName}" (${data.fileSize}) berhasil diunggah!`);
    } catch {
      setFormError('Terjadi kesalahan saat mengunggah berkas');
    } finally {
      setFormUploading(false);
    }
  };

  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const res = await fetch('/api/admin/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: formCode || undefined,
          title: formTitle,
          description: formDescription,
          targetAudience: formTargetAudience,
          serviceId: formServiceId || undefined,
          fileUrl: formFileUrl || undefined,
          externalUrl: formExternalUrl || undefined,
          instructions: formInstructions || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menambahkan formulir');
        setFormLoading(false);
        return;
      }

      setShowAddFormModal(false);
      router.refresh();
    } catch {
      setFormError('Kesalahan jaringan');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFormId) return;
    setFormLoading(true);
    setFormError('');

    try {
      const res = await fetch(`/api/admin/forms/${editingFormId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: formCode || undefined,
          title: formTitle,
          description: formDescription,
          targetAudience: formTargetAudience,
          serviceId: formServiceId || undefined,
          fileUrl: formFileUrl || undefined,
          externalUrl: formExternalUrl || undefined,
          instructions: formInstructions || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal memperbarui formulir');
        setFormLoading(false);
        return;
      }

      setShowEditFormModal(false);
      setEditingFormId(null);
      router.refresh();
    } catch {
      setFormError('Kesalahan jaringan');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteForm = async (id: string, name: string) => {
    if (!confirm(`Hapus formulir "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/forms/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert('Gagal menghapus formulir');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  // ---------------- DOCUMENT HANDLERS ----------------
  const openAddDocModal = () => {
    setDocTitle('');
    setDocCategory('Pedoman');
    setDocDescription('');
    setDocFileUrl('');
    setDocFileName('');
    setDocFileSize('');
    setDocIsPublished(true);
    setDocError('');
    setDocUploadSuccess('');
    setShowAddDocModal(true);
  };

  const openEditDocModal = (d: DocumentItem) => {
    setEditingDocId(d.id);
    setDocTitle(d.title);
    setDocCategory(d.category);
    setDocDescription(d.description || '');
    setDocFileUrl(d.fileUrl);
    setDocFileName(d.fileName || '');
    setDocFileSize(d.fileSize || '');
    setDocIsPublished(d.isPublished);
    setDocError('');
    setDocUploadSuccess('');
    setShowEditDocModal(true);
  };

  const handleDocFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocUploading(true);
    setDocError('');
    setDocUploadSuccess('');

    try {
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setDocError(data.error || 'Gagal mengunggah berkas dokumen');
        setDocUploading(false);
        return;
      }

      setDocFileUrl(data.url);
      setDocFileName(data.fileName);
      setDocFileSize(data.fileSize);
      setDocUploadSuccess(`Berkas "${data.fileName}" (${data.fileSize}) berhasil diunggah!`);
    } catch {
      setDocError('Terjadi kesalahan saat mengunggah berkas');
    } finally {
      setDocUploading(false);
    }
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocLoading(true);
    setDocError('');

    try {
      const res = await fetch('/api/admin/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: docTitle,
          category: docCategory,
          description: docDescription || undefined,
          fileUrl: docFileUrl,
          fileName: docFileName || undefined,
          fileSize: docFileSize || undefined,
          isPublished: docIsPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setDocError(data.error || 'Gagal menambahkan dokumen');
        setDocLoading(false);
        return;
      }

      setShowAddDocModal(false);
      router.refresh();
    } catch {
      setDocError('Kesalahan jaringan');
    } finally {
      setDocLoading(false);
    }
  };

  const handleUpdateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDocId) return;
    setDocLoading(true);
    setDocError('');

    try {
      const res = await fetch(`/api/admin/documents/${editingDocId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: docTitle,
          category: docCategory,
          description: docDescription || undefined,
          fileUrl: docFileUrl,
          fileName: docFileName || undefined,
          fileSize: docFileSize || undefined,
          isPublished: docIsPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setDocError(data.error || 'Gagal memperbarui dokumen');
        setDocLoading(false);
        return;
      }

      setShowEditDocModal(false);
      setEditingDocId(null);
      router.refresh();
    } catch {
      setDocError('Kesalahan jaringan');
    } finally {
      setDocLoading(false);
    }
  };

  const handleDeleteDoc = async (id: string, name: string) => {
    if (!confirm(`Hapus dokumen "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/documents/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      } else {
        alert('Gagal menghapus dokumen');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  // Filtered lists
  const filteredForms = initialForms.filter((f) => {
    const q = searchFormQuery.toLowerCase();
    return (
      f.title.toLowerCase().includes(q) ||
      (f.code && f.code.toLowerCase().includes(q)) ||
      f.description.toLowerCase().includes(q)
    );
  });

  const filteredDocs = initialDocuments.filter((d) => {
    const q = searchDocQuery.toLowerCase();
    return (
      d.title.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      (d.description && d.description.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 gap-2 sm:gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('forms')}
          className={`pb-3 text-xs md:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'forms'
              ? 'border-amber-500 text-[#0B2545]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Formulir Layanan BAAK</span>
          <span className="bg-slate-100 text-slate-700 text-[10px] md:text-xs px-2 py-0.5 rounded-full font-mono font-bold">
            {initialForms.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`pb-3 text-xs md:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'documents'
              ? 'border-amber-500 text-[#0B2545]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Pedoman & Dokumen Akademik</span>
          <span className="bg-slate-100 text-slate-700 text-[10px] md:text-xs px-2 py-0.5 rounded-full font-mono font-bold">
            {initialDocuments.length}
          </span>
        </button>
      </div>

      {/* ================= TAB 1: FORMULIR LAYANAN ================= */}
      {activeTab === 'forms' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchFormQuery}
                onChange={(e) => setSearchFormQuery(e.target.value)}
                placeholder="Cari formulir atau kode..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
              />
            </div>

            <button
              onClick={openAddFormModal}
              className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" /> Tambah Formulir Baru
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
            <table className="academic-table">
              <thead>
                <tr>
                  <th className="w-20 text-center">Kode</th>
                  <th>Nama Formulir & Deskripsi</th>
                  <th className="w-24 text-center">Sasaran</th>
                  <th className="w-48">Layanan Terkait</th>
                  <th className="w-28 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredForms.length > 0 ? (
                  filteredForms.map((f) => (
                    <tr key={f.id}>
                      <td className="text-center font-mono font-bold text-xs text-amber-800">
                        {f.code || '-'}
                      </td>
                      <td>
                        <div className="font-bold text-[#0B2545] text-xs md:text-sm">
                          {f.title}
                        </div>
                        <div className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                          {f.description}
                        </div>
                      </td>
                      <td className="text-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs bg-slate-100 text-slate-700 border border-slate-200">
                          {f.targetAudience}
                        </span>
                      </td>
                      <td className="text-xs text-slate-700">
                        {f.service?.title || '-'}
                      </td>
                      <td className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <a
                            href={f.fileUrl || f.externalUrl || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-slate-500 hover:text-[#0B2545]"
                            title="Unduh / Tinjau Berkas"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => openEditFormModal(f)}
                            className="p-1 text-blue-600 hover:text-blue-800"
                            title="Edit Formulir"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteForm(f.id, f.title)}
                            className="p-1 text-red-500 hover:text-red-700"
                            title="Hapus Formulir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-slate-500 text-xs">
                      Tidak ada formulir yang sesuai pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: PEDOMAN & DOKUMEN AKADEMIK ================= */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchDocQuery}
                onChange={(e) => setSearchDocQuery(e.target.value)}
                placeholder="Cari pedoman, kalender, akreditasi..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
              />
            </div>

            <button
              onClick={openAddDocModal}
              className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" /> Tambah Dokumen Baru
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
            <table className="academic-table">
              <thead>
                <tr>
                  <th className="w-12 text-center">No</th>
                  <th>Judul Dokumen & Deskripsi</th>
                  <th className="w-40">Kategori</th>
                  <th className="w-24 text-center">Status</th>
                  <th className="w-28 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.length > 0 ? (
                  filteredDocs.map((doc, idx) => (
                    <tr key={doc.id}>
                      <td className="text-center font-bold text-xs text-slate-500">
                        {idx + 1}
                      </td>
                      <td>
                        <div className="font-bold text-[#0B2545] text-xs md:text-sm">
                          {doc.title}
                        </div>
                        <div className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                          {doc.description || '-'}
                        </div>
                      </td>
                      <td>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-slate-100 text-slate-700 border border-slate-200">
                          {doc.category}
                        </span>
                      </td>
                      <td className="text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-xs ${
                            doc.isPublished
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {doc.isPublished ? 'Publik' : 'Draft'}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <a
                            href={doc.fileUrl || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-slate-500 hover:text-[#0B2545]"
                            title="Unduh / Tinjau Berkas"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => openEditDocModal(doc)}
                            className="p-1 text-blue-600 hover:text-blue-800"
                            title="Edit Dokumen"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteDoc(doc.id, doc.title)}
                            className="p-1 text-red-500 hover:text-red-700"
                            title="Hapus Dokumen"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-slate-500 text-xs">
                      Tidak ada dokumen yang sesuai pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODAL ADD FORM ================= */}
      {showAddFormModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Tambah Formulir Administrasi Baru
              </h3>
              <button
                onClick={() => setShowAddFormModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {formError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formUploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{formUploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateForm} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kode Form</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="FM-BAAK-20"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs font-mono uppercase focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Sasaran Pengguna</label>
                  <select
                    value={formTargetAudience}
                    onChange={(e) => setFormTargetAudience(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="MAHASISWA">MAHASISWA</option>
                    <option value="ALUMNI">ALUMNI</option>
                    <option value="DOSEN">DOSEN</option>
                    <option value="UMUM">UMUM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Formulir</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Contoh: Formulir Permohonan Izin Penelitian Skripsi"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Penjelasan fungsi dan peruntukan formulir ini..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Layanan Terkait (Opsional)</label>
                <select
                  value={formServiceId}
                  onChange={(e) => setFormServiceId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                >
                  <option value="">-- Tidak Terkait Layanan Khusus --</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>

              <div className="border border-dashed border-slate-300 p-3 rounded-xs bg-slate-50 space-y-2">
                <label className="block text-slate-700 font-semibold">Unggah File PDF / Dokumen</label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{formUploading ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                    <input
                      type="file"
                      onChange={handleFormFileUpload}
                      accept=".pdf,.doc,.docx,.xls,.xlsx"
                      className="hidden"
                      disabled={formUploading}
                    />
                  </label>
                  <span className="text-[11px] text-slate-500 truncate">
                    {formFileUrl ? formFileUrl : 'Belum ada berkas dipilih'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Atau Tautan Eksternal (Google Drive / Sites)</label>
                <input
                  type="text"
                  value={formExternalUrl}
                  onChange={(e) => setFormExternalUrl(e.target.value)}
                  placeholder="https://sites.google.com/view/baakbox/..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Petunjuk Pengisian (Opsional)</label>
                <input
                  type="text"
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                  placeholder="Contoh: Diisi dengan pulpen hitam dan disahkan oleh DPA."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddFormModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={formLoading || formUploading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {formLoading ? 'Menyimpan...' : 'Simpan Formulir'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL EDIT FORM ================= */}
      {showEditFormModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Edit Formulir Administrasi
              </h3>
              <button
                onClick={() => setShowEditFormModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {formError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formUploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{formUploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleUpdateForm} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kode Form</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs font-mono uppercase focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Sasaran Pengguna</label>
                  <select
                    value={formTargetAudience}
                    onChange={(e) => setFormTargetAudience(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="MAHASISWA">MAHASISWA</option>
                    <option value="ALUMNI">ALUMNI</option>
                    <option value="DOSEN">DOSEN</option>
                    <option value="UMUM">UMUM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nama Formulir</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Layanan Terkait</label>
                <select
                  value={formServiceId}
                  onChange={(e) => setFormServiceId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                >
                  <option value="">-- Tidak Terkait Layanan Khusus --</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>

              <div className="border border-dashed border-slate-300 p-3 rounded-xs bg-slate-50 space-y-2">
                <label className="block text-slate-700 font-semibold">Unggah File PDF / Dokumen Baru</label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{formUploading ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                    <input
                      type="file"
                      onChange={handleFormFileUpload}
                      accept=".pdf,.doc,.docx,.xls,.xlsx"
                      className="hidden"
                      disabled={formUploading}
                    />
                  </label>
                  <span className="text-[11px] text-slate-500 truncate">
                    {formFileUrl ? formFileUrl : 'Belum ada berkas dipilih'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Atau Tautan Eksternal</label>
                <input
                  type="text"
                  value={formExternalUrl}
                  onChange={(e) => setFormExternalUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Petunjuk Pengisian</label>
                <input
                  type="text"
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowEditFormModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={formLoading || formUploading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {formLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL ADD DOCUMENT ================= */}
      {showAddDocModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Tambah Dokumen / Pedoman Akademik Baru
              </h3>
              <button
                onClick={() => setShowAddDocModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {docError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{docError}</span>
              </div>
            )}

            {docUploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{docUploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateDoc} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Judul Dokumen <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="Contoh: Buku Pedoman Akademik Program Sarjana (S1)"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Kategori Dokumen <span className="text-red-500">*</span>
                </label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                >
                  <option value="Pedoman">Pedoman</option>
                  <option value="Dokumen Akademik">Dokumen Akademik</option>
                  <option value="Kalender Akademik">Kalender Akademik</option>
                  <option value="Akreditasi">Akreditasi</option>
                  <option value="Formulir">Formulir</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Deskripsi Dokumen</label>
                <textarea
                  rows={2}
                  value={docDescription}
                  onChange={(e) => setDocDescription(e.target.value)}
                  placeholder="Keterangan singkat mengenai dokumen ini..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* File Upload Box */}
              <div className="border border-dashed border-slate-300 p-3 rounded-xs bg-slate-50 space-y-2">
                <label className="block text-slate-700 font-semibold">
                  Unggah Berkas Dokumen (PDF, DOCX, dll)
                </label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{docUploading ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                    <input
                      type="file"
                      onChange={handleDocFileUpload}
                      accept=".pdf,.doc,.docx,.xls,.xlsx"
                      className="hidden"
                      disabled={docUploading}
                    />
                  </label>
                  <span className="text-[11px] text-slate-500 truncate">
                    {docFileUrl ? docFileUrl : 'Belum ada berkas diunggah'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Atau Masukkan Tautan / URL Berkas Langsung <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docFileUrl}
                  onChange={(e) => setDocFileUrl(e.target.value)}
                  placeholder="/documents/pedoman/pedoman_akademik_s1_upy.pdf atau https://..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="docIsPublished"
                  checked={docIsPublished}
                  onChange={(e) => setDocIsPublished(e.target.checked)}
                  className="rounded-xs text-[#0B2545] focus:ring-[#0B2545]"
                />
                <label htmlFor="docIsPublished" className="text-slate-700 font-medium cursor-pointer">
                  Tampilkan di portal publik (Published)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddDocModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={docLoading || docUploading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {docLoading ? 'Menyimpan...' : 'Simpan Dokumen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL EDIT DOCUMENT ================= */}
      {showEditDocModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Edit Dokumen / Pedoman Akademik
              </h3>
              <button
                onClick={() => setShowEditDocModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            {docError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{docError}</span>
              </div>
            )}

            {docUploadSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{docUploadSuccess}</span>
              </div>
            )}

            <form onSubmit={handleUpdateDoc} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Judul Dokumen <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Kategori Dokumen <span className="text-red-500">*</span>
                </label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                >
                  <option value="Pedoman">Pedoman</option>
                  <option value="Dokumen Akademik">Dokumen Akademik</option>
                  <option value="Kalender Akademik">Kalender Akademik</option>
                  <option value="Akreditasi">Akreditasi</option>
                  <option value="Formulir">Formulir</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Deskripsi Dokumen</label>
                <textarea
                  rows={2}
                  value={docDescription}
                  onChange={(e) => setDocDescription(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* File Upload Box */}
              <div className="border border-dashed border-slate-300 p-3 rounded-xs bg-slate-50 space-y-2">
                <label className="block text-slate-700 font-semibold">
                  Ganti / Unggah Berkas Baru (PDF, DOCX, dll)
                </label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 font-medium">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{docUploading ? 'Mengunggah...' : 'Pilih Berkas'}</span>
                    <input
                      type="file"
                      onChange={handleDocFileUpload}
                      accept=".pdf,.doc,.docx,.xls,.xlsx"
                      className="hidden"
                      disabled={docUploading}
                    />
                  </label>
                  <span className="text-[11px] text-slate-500 truncate">
                    {docFileUrl ? docFileUrl : 'Belum ada berkas diunggah'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Atau Tautan / URL Berkas Langsung <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docFileUrl}
                  onChange={(e) => setDocFileUrl(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editDocIsPublished"
                  checked={docIsPublished}
                  onChange={(e) => setDocIsPublished(e.target.checked)}
                  className="rounded-xs text-[#0B2545] focus:ring-[#0B2545]"
                />
                <label htmlFor="editDocIsPublished" className="text-slate-700 font-medium cursor-pointer">
                  Tampilkan di portal publik (Published)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowEditDocModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={docLoading || docUploading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50"
                >
                  {docLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
