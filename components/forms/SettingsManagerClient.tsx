'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save, CheckCircle2, AlertCircle } from 'lucide-react';

interface SettingItem {
  id: string;
  key: string;
  value: string;
  description?: string | null;
}

export default function SettingsManagerClient({
  initialSettings,
}: {
  initialSettings: SettingItem[];
}) {
  const router = useRouter();
  const [settings, setSettings] = useState<SettingItem[]>(initialSettings);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleValueChange = (id: string, val: string) => {
    setSettings((prev) =>
      prev.map((s) => (s.id === id ? { ...s, value: val } : s))
    );
  };

  const handleSaveAll = async () => {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: settings.map((s) => ({ id: s.id, value: s.value })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal menyimpan pengaturan');
        setLoading(false);
        return;
      }

      setSuccessMsg('Seluruh variabel pengaturan berhasil diperbarui!');
      router.refresh();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setErrorMsg('Kesalahan jaringan saat menyimpan');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: newKey,
          value: newValue,
          description: newDesc || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Gagal menambahkan pengaturan');
        setLoading(false);
        return;
      }

      setShowAddModal(false);
      setNewKey('');
      setNewValue('');
      setNewDesc('');
      setSuccessMsg('Pengaturan baru berhasil ditambahkan!');
      router.refresh();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setErrorMsg('Kesalahan jaringan');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, keyName: string) => {
    if (!confirm(`Hapus pengaturan "${keyName}"?`)) return;

    try {
      const res = await fetch(`/api/admin/settings?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSettings((prev) => prev.filter((s) => s.id !== id));
        setSuccessMsg(`Pengaturan "${keyName}" berhasil dihapus`);
        router.refresh();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        alert('Gagal menghapus pengaturan');
      }
    } catch {
      alert('Terjadi kesalahan jaringan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xs flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Variabel Pengaturan
        </button>

        <button
          onClick={handleSaveAll}
          disabled={loading}
          className="px-5 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" /> {loading ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xs overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="font-bold text-xs text-[#0B2545] uppercase tracking-wider">
            Variabel Pengaturan Portal & Jam Layanan
          </span>
          <span className="text-[11px] text-slate-500">
            Total {settings.length} variabel terdaftar
          </span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {settings.map((item) => (
            <div key={item.id} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-slate-50/50">
              <div className="md:col-span-4">
                <span className="font-mono font-bold text-slate-800 text-[11px] block">{item.key}</span>
                <span className="text-slate-400 text-[10px]">{item.description || 'Pengaturan sistem'}</span>
              </div>
              <div className="md:col-span-7">
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) => handleValueChange(item.id, e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xs text-slate-800 font-medium focus:border-[#0B2545] focus:outline-none"
                />
              </div>
              <div className="md:col-span-1 flex justify-end">
                <button
                  onClick={() => handleDelete(item.id, item.key)}
                  className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  title="Hapus variabel ini"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Add Setting */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-xs max-w-md w-full p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-bold text-base text-[#0B2545]">
                Tambah Variabel Pengaturan Baru
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Key (Kunci Pengaturan)</label>
                <input
                  type="text"
                  required
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="contoh: contact_whatsapp atau service_hours"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs font-mono focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nilai (Value)</label>
                <input
                  type="text"
                  required
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Nilai yang ingin disimpan"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xs focus:border-[#0B2545] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Deskripsi (Opsional)</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Keterangan singkat fungsi pengaturan ini"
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
                  {loading ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
