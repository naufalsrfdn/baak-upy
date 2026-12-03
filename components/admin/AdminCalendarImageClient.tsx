'use client';

import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Image as ImageIcon, 
  Save, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Eye,
  FileText,
  Upload,
  FolderOpen
} from 'lucide-react';

interface CalendarSettings {
  academicYear: string;
  imageFull: string;
  imageGanjil: string;
  imageGenap: string;
  pdfUrl: string;
}

export default function AdminCalendarImageClient({
  initialSettings,
}: {
  initialSettings: CalendarSettings;
}) {
  const [settings, setSettings] = useState<CalendarSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [previewTab, setPreviewTab] = useState<'full' | 'ganjil' | 'genap'>('full');

  const getPreviewImage = () => {
    switch (previewTab) {
      case 'ganjil':
        return settings.imageGanjil;
      case 'genap':
        return settings.imageGenap;
      default:
        return settings.imageFull;
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'imageFull' | 'imageGanjil' | 'imageGenap' | 'pdfUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(field);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal mengunggah berkas kalender.');
        setUploadingField(null);
        return;
      }

      setSettings((prev) => ({ ...prev, [field]: data.url }));
      setSuccessMsg(`Berkas "${file.name}" berhasil diunggah! Jangan lupa klik "Simpan Pengaturan Kalender" untuk menerapkan.`);

      // Automatically switch preview to the uploaded image
      if (field === 'imageFull') setPreviewTab('full');
      else if (field === 'imageGanjil') setPreviewTab('ganjil');
      else if (field === 'imageGenap') setPreviewTab('genap');
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan saat mengunggah berkas.');
    } finally {
      setUploadingField(null);
      // Reset input value so same file can be re-uploaded if needed
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/calendar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal menyimpan pengaturan gambar kalender.');
        setSaving(false);
        return;
      }

      setSuccessMsg('Pengaturan gambar kalender akademik berhasil diperbarui dan aktif di website!');
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch {
      setErrorMsg('Terjadi gangguan jaringan saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notice Banner */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-xs text-blue-900 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <CalendarIcon className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-blue-900">
              Pengelolaan Kalender Akademik Berbasis Gambar Resmi
            </h4>
            <p className="text-blue-800 leading-relaxed">
              Sistem kalender menggunakan tampilan gambar poster resmi resolusi tinggi. Anda dapat <strong>langsung memilih file dari laptop/komputer Anda</strong> untuk diunggah secara instan tanpa perlu memindahkan file manual.
            </p>
          </div>
        </div>

        <a
          href="/informasi/kalender-akademik"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold text-xs shrink-0 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Lihat di Website</span>
        </a>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Settings with File Uploaders */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-amber-600" />
              Atur Gambar &amp; Dokumen Kalender
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tentukan tahun akademik aktif serta unggah berkas poster resmi kalender.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            {/* Tahun Akademik */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Tahun Akademik Aktif <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 2025/2026"
                value={settings.academicYear}
                onChange={(e) => setSettings({ ...settings, academicYear: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
              />
            </div>

            {/* 1. Gambar Lengkap (Full) */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Gambar Kalender Lengkap (Tahun Penuh) <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-medium">SVG / PNG / JPG</span>
              </div>

              {/* Upload Button */}
              <div className="flex items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-md shadow-xs transition-colors shrink-0">
                  {uploadingField === 'imageFull' ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5 text-amber-400" />
                      <span>Pilih / Unggah File</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".svg,.png,.jpg,.jpeg,.webp"
                    disabled={uploadingField === 'imageFull'}
                    onChange={(e) => handleFileUpload(e, 'imageFull')}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-slate-500 truncate">
                  {settings.imageFull || 'Belum ada gambar'}
                </span>
              </div>

              {/* Path / URL input fallback */}
              <div>
                <input
                  type="text"
                  required
                  placeholder="/images/kalender/kalender-akademik-upy-2025-2026.svg"
                  value={settings.imageFull}
                  onChange={(e) => setSettings({ ...settings, imageFull: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#0B2545]"
                />
              </div>
            </div>

            {/* 2. Gambar Semester Ganjil */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Gambar Semester Ganjil <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-medium">SVG / PNG / JPG</span>
              </div>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-md shadow-xs transition-colors shrink-0">
                  {uploadingField === 'imageGanjil' ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5 text-amber-400" />
                      <span>Pilih / Unggah File</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".svg,.png,.jpg,.jpeg,.webp"
                    disabled={uploadingField === 'imageGanjil'}
                    onChange={(e) => handleFileUpload(e, 'imageGanjil')}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-slate-500 truncate">
                  {settings.imageGanjil || 'Belum ada gambar'}
                </span>
              </div>

              <div>
                <input
                  type="text"
                  required
                  placeholder="/images/kalender/kalender-akademik-ganjil-2025-2026.svg"
                  value={settings.imageGanjil}
                  onChange={(e) => setSettings({ ...settings, imageGanjil: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#0B2545]"
                />
              </div>
            </div>

            {/* 3. Gambar Semester Genap */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Gambar Semester Genap <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-medium">SVG / PNG / JPG</span>
              </div>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-md shadow-xs transition-colors shrink-0">
                  {uploadingField === 'imageGenap' ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5 text-amber-400" />
                      <span>Pilih / Unggah File</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".svg,.png,.jpg,.jpeg,.webp"
                    disabled={uploadingField === 'imageGenap'}
                    onChange={(e) => handleFileUpload(e, 'imageGenap')}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-slate-500 truncate">
                  {settings.imageGenap || 'Belum ada gambar'}
                </span>
              </div>

              <div>
                <input
                  type="text"
                  required
                  placeholder="/images/kalender/kalender-akademik-genap-2025-2026.svg"
                  value={settings.imageGenap}
                  onChange={(e) => setSettings({ ...settings, imageGenap: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#0B2545]"
                />
              </div>
            </div>

            {/* 4. PDF Unduhan Resmi */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  URL Unduhan PDF Resmi Kalender
                </label>
                <span className="text-[10px] text-slate-500 font-medium">Dokumen PDF</span>
              </div>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold rounded-md shadow-xs transition-colors shrink-0">
                  {uploadingField === 'pdfUrl' ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Unggah PDF</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".pdf"
                    disabled={uploadingField === 'pdfUrl'}
                    onChange={(e) => handleFileUpload(e, 'pdfUrl')}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-slate-500 truncate">
                  {settings.pdfUrl || 'Belum ada berkas PDF'}
                </span>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="/documents/kalender_akademik_upy_2025_2026.pdf"
                  value={settings.pdfUrl}
                  onChange={(e) => setSettings({ ...settings, pdfUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#0B2545]"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving || !!uploadingField}
                className="w-full py-2.5 px-4 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menyimpan Pengaturan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan Kalender</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Interactive Preview */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                <Eye className="w-4 h-4 text-blue-600" />
                Pratinjau Gambar Kalender Aktif
              </h3>
              <p className="text-xs text-slate-500">
                Tampilan persis seperti yang dilihat oleh mahasiswa di portal publik.
              </p>
            </div>

            {/* Preview Tabs */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewTab('full')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  previewTab === 'full'
                    ? 'bg-[#0B2545] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tahun Penuh
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('ganjil')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  previewTab === 'ganjil'
                    ? 'bg-[#0B2545] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ganjil
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('genap')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  previewTab === 'genap'
                    ? 'bg-[#0B2545] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Genap
              </button>
            </div>
          </div>

          {/* Image Canvas Box */}
          <div className="bg-slate-100 rounded-lg p-3 border border-slate-200 flex flex-col items-center justify-center min-h-[420px] overflow-auto">
            {getPreviewImage() ? (
              <img
                src={getPreviewImage()}
                alt="Pratinjau Kalender Akademik"
                key={getPreviewImage()}
                className="max-w-full max-h-[500px] object-contain rounded-md shadow-sm border border-slate-200 bg-white"
                onError={(e) => {
                  e.currentTarget.src = '/images/kalender/kalender-akademik-upy-2025-2026.svg';
                }}
              />
            ) : (
              <div className="text-center py-10 text-slate-400">
                <ImageIcon className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p>Belum ada berkas gambar kalender yang dipilih.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span className="truncate max-w-sm">Berkas aktif: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800 font-mono text-[11px]">{getPreviewImage()}</code></span>
            {getPreviewImage() && (
              <a
                href={getPreviewImage()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 hover:underline flex items-center gap-1 font-semibold shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
                Buka gambar tab baru
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
