'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { 
  Download, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  X, 
  RotateCcw, 
  Calendar as CalendarIcon, 
  FileText, 
  Sparkles,
  ExternalLink,
  Info
} from 'lucide-react';

interface CalendarImageViewerProps {
  initialYear?: string;
  defaultImages?: {
    full: string;
    ganjil: string;
    genap: string;
    pdfUrl?: string;
  };
}

export default function CalendarImageViewer({
  initialYear = '2025/2026',
  defaultImages = {
    full: '/images/kalender/kalender-akademik-upy-2025-2026.svg',
    ganjil: '/images/kalender/kalender-akademik-ganjil-2025-2026.svg',
    genap: '/images/kalender/kalender-akademik-genap-2025-2026.svg',
    pdfUrl: '/documents/kalender_akademik_upy_2025_2026.pdf',
  },
}: CalendarImageViewerProps) {
  const [activeTab, setActiveTab] = useState<'full' | 'ganjil' | 'genap'>('full');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const getCurrentImage = () => {
    switch (activeTab) {
      case 'ganjil':
        return defaultImages.ganjil;
      case 'genap':
        return defaultImages.genap;
      default:
        return defaultImages.full;
    }
  };

  const getActiveTitle = () => {
    switch (activeTab) {
      case 'ganjil':
        return `Kalender Akademik Semester Ganjil TA ${initialYear}`;
      case 'genap':
        return `Kalender Akademik Semester Genap TA ${initialYear}`;
      default:
        return `Kalender Akademik Lengkap TA ${initialYear}`;
    }
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.25, 0.75));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Controller Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Semester / View Selection Tabs */}
        <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-1 text-xs font-semibold w-full md:w-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('full');
              setZoomLevel(1);
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-md transition-all ${
              activeTab === 'full'
                ? 'bg-[#0B2545] text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tahun Penuh (Full)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('ganjil');
              setZoomLevel(1);
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-md transition-all ${
              activeTab === 'ganjil'
                ? 'bg-[#0B2545] text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semester Ganjil
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('genap');
              setZoomLevel(1);
            }}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-md transition-all ${
              activeTab === 'genap'
                ? 'bg-[#0B2545] text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semester Genap
          </button>
        </div>

        {/* Action Controls: Zoom & Download */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Zoom Controls */}
          <div className="flex items-center border border-slate-300 rounded-lg bg-slate-50 p-0.5 text-slate-700">
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-1.5 hover:bg-white hover:text-[#0B2545] rounded-md transition-colors"
              title="Perkecil Tampilan"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-mono font-bold text-slate-600">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-1.5 hover:bg-white hover:text-[#0B2545] rounded-md transition-colors"
              title="Perbesar Tampilan"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {zoomLevel !== 1 && (
              <button
                type="button"
                onClick={handleResetZoom}
                className="p-1.5 hover:bg-white hover:text-[#0B2545] rounded-md transition-colors border-l border-slate-200"
                title="Reset Ukuran Normal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-300 transition-colors"
            title="Tampilkan Layar Penuh"
          >
            <Maximize2 className="w-4 h-4" />
            <span className="hidden sm:inline">Layar Penuh</span>
          </button>

          {/* Download Image Button */}
          <a
            href={getCurrentImage()}
            download={`${getActiveTitle().toLowerCase().replace(/\s+/g, '_')}.svg`}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#0B2545] hover:bg-[#133E70] text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Gambar</span>
          </a>
        </div>
      </div>

      {/* Main Image Display Canvas */}
      <div className="bg-slate-100/80 rounded-xl border border-slate-300 p-2 sm:p-4 overflow-hidden shadow-inner flex flex-col items-center">
        <div className="text-center py-2 text-xs text-slate-500 font-medium">
          Menampilkan: <strong className="text-slate-800">{getActiveTitle()}</strong>
          <span className="text-slate-400 ml-2">(Klik tombol Layar Penuh untuk tampilan resolusi maksimal)</span>
        </div>

        <div className="w-full overflow-auto max-h-[750px] flex justify-center p-2 rounded-lg bg-white/60">
          <div
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease-out',
            }}
            className="transition-transform max-w-full"
          >
            {/* Calendar Poster Graphic */}
            <img
              src={getCurrentImage()}
              alt={getActiveTitle()}
              className="w-full max-w-[1100px] h-auto shadow-md rounded-lg border border-slate-200 bg-white cursor-zoom-in"
              onClick={() => setIsFullscreen(true)}
            />
          </div>
        </div>
      </div>

      {/* Helpful Academic Notes Card */}
      <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-5 text-xs text-slate-700 space-y-2">
        <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
          <Info className="w-4 h-4 text-amber-600" />
          <span>Informasi Penting Terkait Kalender Akademik UPY:</span>
        </div>
        <ul className="list-disc pl-5 space-y-1 text-slate-600">
          <li>
            Jadwal kegiatan akademik di atas berlaku bagi seluruh mahasiswa program <strong>Sarjana (S1)</strong> dan <strong>Pascasarjana (S2)</strong> di lingkungan Universitas PGRI Yogyakarta.
          </li>
          <li>
            Her-registrasi pembayaran SPP dan input KRS dilakukan secara online melalui portal resmi <strong>SYNTHESIS SSO</strong> (synthesis.upy.ac.id).
          </li>
          <li>
            Jika memerlukan bantuan perubahan KRS (KPRS) atau permohonan Cuti Akademik, silakan kunjungi loket layanan tatap muka <strong>Biro Administrasi Akademik (BAAK)</strong> di Gedung A Lantai 1 Sayap Kanan Kampus UPY Sonosewu pada hari dan jam kerja.
          </li>
        </ul>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col p-4 animate-in fade-in duration-200"
          onClick={() => setIsFullscreen(false)}
        >
          {/* Modal Header */}
          <div 
            className="flex items-center justify-between text-white pb-3 max-w-7xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm sm:text-base">{getActiveTitle()}</h3>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={getCurrentImage()}
                download={`${getActiveTitle().toLowerCase().replace(/\s+/g, '_')}.svg`}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-[#0B2545] text-xs font-bold rounded-md transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Unduh</span>
              </a>

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors"
                title="Tutup Layar Penuh"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Image Body */}
          <div 
            className="flex-1 overflow-auto flex items-center justify-center p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={getCurrentImage()}
              alt={getActiveTitle()}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
