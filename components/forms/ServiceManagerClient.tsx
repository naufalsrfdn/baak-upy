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
  CheckSquare,
  ListOrdered,
  FileText,
  Search,
  X,
} from 'lucide-react';

interface RequirementInput {
  title: string;
  description: string;
}

interface ProcedureInput {
  title: string;
  description: string;
}

export interface FormOption {
  id: string;
  code?: string | null;
  title: string;
  targetAudience: string;
  fileUrl?: string | null;
  serviceId?: string | null;
  service?: { id: string; title: string } | null;
}

interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  targetGroup: string;
  summary: string;
  description?: string | null;
  processingTime?: string | null;
  cost?: string | null;
  externalFormUrl?: string | null;
  requirements?: { id?: string; title: string; description?: string | null; orderIndex?: number }[];
  procedures?: { id?: string; stepNumber?: number; title: string; description?: string | null }[];
  forms?: { id: string; code?: string | null; title: string }[];
}

export default function ServiceManagerClient({
  initialServices,
  initialForms = [],
}: {
  initialServices: ServiceItem[];
  initialForms?: FormOption[];
}) {
  const router = useRouter();
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [allForms, setAllForms] = useState<FormOption[]>(initialForms);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);

  useEffect(() => {
    setAllForms(initialForms);
  }, [initialForms]);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Mahasiswa');
  const [targetGroup, setTargetGroup] = useState('MAHASISWA');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [processingTime, setProcessingTime] = useState('1-3 Hari Kerja');
  const [cost, setCost] = useState('Gratis');
  const [externalFormUrl, setExternalFormUrl] = useState('');
  const [requirements, setRequirements] = useState<RequirementInput[]>([]);
  const [procedures, setProcedures] = useState<ProcedureInput[]>([]);
  const [selectedFormIds, setSelectedFormIds] = useState<string[]>([]);
  const [formSearch, setFormSearch] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Mahasiswa');
    setTargetGroup('MAHASISWA');
    setSummary('');
    setDescription('');
    setProcessingTime('1-3 Hari Kerja');
    setCost('Gratis');
    setExternalFormUrl('');
    setRequirements([{ title: '', description: '' }]);
    setProcedures([{ title: '', description: '' }]);
    setSelectedFormIds([]);
    setFormSearch('');
    setError('');
    setShowModal(true);
  };

  const openEditModal = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setTitle(svc.title);
    setCategory(svc.category);
    setTargetGroup(svc.targetGroup);
    setSummary(svc.summary);
    setDescription(svc.description || '');
    setProcessingTime(svc.processingTime || '1-3 Hari Kerja');
    setCost(svc.cost || 'Gratis');
    setExternalFormUrl(svc.externalFormUrl || '');
    setRequirements(
      svc.requirements && svc.requirements.length > 0
        ? svc.requirements.map((r) => ({
            title: r.title,
            description: r.description || '',
          }))
        : []
    );
    setProcedures(
      svc.procedures && svc.procedures.length > 0
        ? svc.procedures.map((p) => ({
            title: p.title,
            description: p.description || '',
          }))
        : []
    );
    setSelectedFormIds(svc.forms ? svc.forms.map((f) => f.id) : []);
    setFormSearch('');
    setError('');
    setShowModal(true);
  };

  const handleAddRequirement = () => {
    setRequirements((prev) => [...prev, { title: '', description: '' }]);
  };

  const handleRemoveRequirement = (index: number) => {
    setRequirements((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleRequirementChange = (
    index: number,
    field: 'title' | 'description',
    val: string
  ) => {
    setRequirements((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: val } : item))
    );
  };

  const handleAddProcedure = () => {
    setProcedures((prev) => [...prev, { title: '', description: '' }]);
  };

  const handleRemoveProcedure = (index: number) => {
    setProcedures((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleProcedureChange = (
    index: number,
    field: 'title' | 'description',
    val: string
  ) => {
    setProcedures((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: val } : item))
    );
  };

  const toggleFormSelection = (formId: string) => {
    setSelectedFormIds((prev) =>
      prev.includes(formId) ? prev.filter((id) => id !== formId) : [...prev, formId]
    );
  };

  const filteredForms = allForms.filter((f) => {
    const q = formSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      f.title.toLowerCase().includes(q) ||
      (f.code && f.code.toLowerCase().includes(q)) ||
      f.targetAudience.toLowerCase().includes(q)
    );
  });

  const selectedFormObjects = allForms.filter((f) => selectedFormIds.includes(f.id));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cleanRequirements = requirements.filter((r) => r.title.trim().length > 0);
    const cleanProcedures = procedures.filter((p) => p.title.trim().length > 0);

    try {
      const url = editingId ? `/api/admin/services/${editingId}` : '/api/admin/services';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          targetGroup,
          summary,
          description,
          processingTime,
          cost,
          externalFormUrl: externalFormUrl || undefined,
          requirements: cleanRequirements,
          procedures: cleanProcedures,
          formIds: selectedFormIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan layanan');
        setLoading(false);
        return;
      }

      if (data.service) {
        const savedService: ServiceItem = data.service;
        const savedFormIds = new Set((savedService.forms || []).map((f) => f.id));

        setServices((prev) => {
          const updatedList = editingId
            ? prev.map((s) => (s.id === editingId ? savedService : s))
            : [...prev, savedService];

          // Remove moved forms from other services' local form arrays
          return updatedList.map((s) => {
            if (s.id === savedService.id) return savedService;
            return {
              ...s,
              forms: (s.forms || []).filter((f) => !savedFormIds.has(f.id)),
            };
          });
        });

        setAllForms((prev) =>
          prev.map((f) => {
            if (savedFormIds.has(f.id)) {
              return {
                ...f,
                serviceId: savedService.id,
                service: { id: savedService.id, title: savedService.title },
              };
            }
            if (f.serviceId === savedService.id) {
              return { ...f, serviceId: null, service: null };
            }
            return f;
          })
        );
      }

      setShowModal(false);
      setEditingId(null);
      router.refresh();
    } catch {
      setError('Kesalahan jaringan saat menghubungi server');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus layanan "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setServices((prev) => prev.filter((s) => s.id !== id));
        setAllForms((prev) =>
          prev.map((f) => (f.serviceId === id ? { ...f, serviceId: null, service: null } : f))
        );
        router.refresh();
      } else {
        alert('Gagal menghapus layanan');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          Total layanan aktif: <strong className="text-[#0B2545]">{services.length}</strong> layanan akademik (tersinkronisasi langsung dengan halaman Layanan Publik).
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Tambah Layanan Baru
        </button>
      </div>

      {/* Services Table */}
      <div className="bg-white border border-slate-200 rounded-xs overflow-x-auto shadow-xs">
        <table className="academic-table">
          <thead>
            <tr>
              <th className="w-12 text-center">No</th>
              <th>Nama Layanan & Ringkasan</th>
              <th className="w-32">Kategori</th>
              <th className="w-24 text-center">Sasaran</th>
              <th className="w-48 text-center">Kelengkapan</th>
              <th className="w-32">Estimasi & Biaya</th>
              <th className="w-28 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {services.map((svc, idx) => {
              const reqCount = svc.requirements?.length || 0;
              const procCount = svc.procedures?.length || 0;
              const formCount = svc.forms?.length || 0;
              return (
                <tr key={svc.id}>
                  <td className="text-center font-bold text-xs text-slate-500">
                    {idx + 1}
                  </td>
                  <td>
                    <div className="font-bold text-[#0B2545] text-xs md:text-sm">
                      {svc.title}
                    </div>
                    <div className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                      {svc.summary}
                    </div>
                  </td>
                  <td className="text-xs font-semibold text-slate-700">
                    {svc.category}
                  </td>
                  <td className="text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs bg-slate-100 text-slate-700 border border-slate-200">
                      {svc.targetGroup}
                    </span>
                  </td>
                  <td className="text-center">
                    <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-xs inline-block">
                      {reqCount} Syarat • {procCount} Tahap • {formCount} Formulir
                    </span>
                  </td>
                  <td className="text-xs text-slate-600">
                    <div className="font-semibold text-slate-800">
                      {svc.processingTime || '1-3 Hari Kerja'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {svc.cost || 'Gratis'}
                    </div>
                  </td>
                  <td className="text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <Link
                        href={`/layanan/${svc.slug}`}
                        target="_blank"
                        className="p-1 text-slate-500 hover:text-[#0B2545]"
                        title="Lihat halaman publik"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => openEditModal(svc)}
                        className="p-1 text-blue-600 hover:text-blue-800 cursor-pointer"
                        title="Edit Layanan, Syarat, Prosedur & Formulir"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(svc.id, svc.title)}
                        className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                        title="Hapus Layanan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Add / Edit Service */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-2xl w-full p-6 space-y-4 shadow-lg max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                {editingId ? 'Edit Layanan Akademik' : 'Tambah Layanan Akademik Baru'}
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

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Nama Layanan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Penerbitan Kartu Ujian Susulan"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none bg-white"
                  >
                    <option value="Mahasiswa">Mahasiswa</option>
                    <option value="Alumni">Alumni</option>
                    <option value="Data Akademik">Data Akademik</option>
                    <option value="Wisuda">Wisuda</option>
                    <option value="Umum">Umum</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sasaran</label>
                  <select
                    value={targetGroup}
                    onChange={(e) => setTargetGroup(e.target.value)}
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
                <label className="block text-slate-700 font-semibold mb-1">
                  Ringkasan Layanan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Penjelasan ringkas 1-2 kalimat yang tampil di kartu katalog"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Deskripsi Lengkap <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Uraian lengkap layanan yang tampil di halaman detail..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Waktu Pengerjaan</label>
                  <input
                    type="text"
                    value={processingTime}
                    onChange={(e) => setProcessingTime(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Biaya Administrasi</label>
                  <input
                    type="text"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Tautan Formulir Online / Eksternal (Opsional)
                </label>
                <input
                  type="text"
                  value={externalFormUrl}
                  onChange={(e) => setExternalFormUrl(e.target.value)}
                  placeholder="https://forms.google.com/..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              {/* Persyaratan Berkas Section */}
              <div className="border-t border-slate-200 pt-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#0B2545] flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-amber-600" />
                    <span>Persyaratan Berkas ({requirements.length})</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddRequirement}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0B2545] font-semibold rounded-xs border border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Syarat
                  </button>
                </div>

                {requirements.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">
                    Belum ada persyaratan berkas ditambahkan. Klik &ldquo;Tambah Syarat&rdquo; untuk menambahkan.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {requirements.map((req, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-xs flex items-start gap-2"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#0B2545] text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-1">
                          {idx + 1}
                        </span>
                        <div className="flex-1 space-y-1.5">
                          <input
                            type="text"
                            value={req.title}
                            onChange={(e) =>
                              handleRequirementChange(idx, 'title', e.target.value)
                            }
                            placeholder="Nama syarat berkas (contoh: KRS semester berjalan yang disetujui Dosen PA)"
                            className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none font-medium"
                          />
                          <input
                            type="text"
                            value={req.description}
                            onChange={(e) =>
                              handleRequirementChange(idx, 'description', e.target.value)
                            }
                            placeholder="Keterangan tambahan (opsional)"
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-xs focus:border-[#0B2545] focus:outline-none text-[11px] text-slate-600"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRequirement(idx)}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer mt-0.5"
                          title="Hapus syarat ini"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Prosedur Pengajuan Section */}
              <div className="border-t border-slate-200 pt-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#0B2545] flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4 text-amber-600" />
                    <span>Alur & Tahapan Prosedur ({procedures.length})</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddProcedure}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0B2545] font-semibold rounded-xs border border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Tahap
                  </button>
                </div>

                {procedures.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">
                    Belum ada tahapan prosedur ditambahkan. Klik &ldquo;Tambah Tahap&rdquo; untuk menambahkan.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {procedures.map((proc, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-xs flex items-start gap-2"
                      >
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-[#0B2545] flex items-center justify-center text-[10px] font-black shrink-0 mt-1">
                          {idx + 1}
                        </span>
                        <div className="flex-1 space-y-1.5">
                          <input
                            type="text"
                            value={proc.title}
                            onChange={(e) =>
                              handleProcedureChange(idx, 'title', e.target.value)
                            }
                            placeholder="Judul tahapan (contoh: Konsultasi Dosen PA)"
                            className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none font-medium"
                          />
                          <input
                            type="text"
                            value={proc.description}
                            onChange={(e) =>
                              handleProcedureChange(idx, 'description', e.target.value)
                            }
                            placeholder="Uraian langkah tahapan..."
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-xs focus:border-[#0B2545] focus:outline-none text-[11px] text-slate-600"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveProcedure(idx)}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer mt-0.5"
                          title="Hapus tahap ini"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Formulir Terkait Section (Pilih dari Daftar Formulir & Dokumen) */}
              <div className="border-t border-slate-200 pt-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-[#0B2545] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-600" />
                    <span>Formulir Terkait ({selectedFormIds.length} dipilih)</span>
                  </label>
                  <Link
                    href="/admin/forms"
                    target="_blank"
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#0B2545] font-semibold rounded-xs border border-slate-300 inline-flex items-center gap-1 text-[11px]"
                  >
                    <ExternalLink className="w-3 h-3" /> Kelola Daftar Formulir
                  </Link>
                </div>

                {/* Selected Forms Preview Chips */}
                {selectedFormObjects.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 p-2 bg-amber-50/60 border border-amber-200 rounded-xs">
                    {selectedFormObjects.map((f) => (
                      <span
                        key={f.id}
                        className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-amber-300 rounded-xs text-[11px] text-slate-800 shadow-2xs"
                      >
                        <span className="font-mono font-bold text-amber-800">
                          {f.code || 'FORM'}
                        </span>
                        <span className="truncate max-w-[200px]">{f.title}</span>
                        <button
                          type="button"
                          onClick={() => toggleFormSelection(f.id)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Lepaskan formulir dari layanan ini"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Search & Selectable List */}
                <div className="border border-slate-200 rounded-xs bg-slate-50 overflow-hidden">
                  <div className="p-2 border-b border-slate-200 bg-white relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formSearch}
                      onChange={(e) => setFormSearch(e.target.value)}
                      placeholder="Cari kode (contoh: FM-BAAK-01) atau nama formulir..."
                      className="w-full pl-7 pr-2.5 py-1 text-xs border border-slate-200 rounded-xs focus:border-[#0B2545] focus:outline-none"
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-200/70">
                    {filteredForms.length === 0 ? (
                      <div className="p-3 text-center text-[11px] text-slate-400 italic">
                        Tidak ada formulir yang cocok. Tambahkan berkas baru di menu Formulir &amp; Dokumen.
                      </div>
                    ) : (
                      filteredForms.map((f) => {
                        const isChecked = selectedFormIds.includes(f.id);
                        const linkedToOther =
                          f.serviceId && f.serviceId !== editingId && f.service?.title;
                        return (
                          <label
                            key={f.id}
                            className={`flex items-start gap-2.5 p-2.5 cursor-pointer transition-colors ${
                              isChecked ? 'bg-blue-50/70' : 'hover:bg-white'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleFormSelection(f.id)}
                              className="mt-0.5 accent-[#0B2545] cursor-pointer"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-mono text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-xs">
                                  {f.code || 'FORM'}
                                </span>
                                <span className="font-semibold text-slate-800 text-xs">
                                  {f.title}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                                <span>Sasaran: {f.targetAudience}</span>
                                {linkedToOther && (
                                  <span className="text-amber-700 font-medium">
                                    • Saat ini terhubung ke: {f.service?.title}
                                  </span>
                                )}
                              </div>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white font-bold rounded-xs disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
