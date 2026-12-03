import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import db from '@/lib/db/prisma';
import ContactFormClient from '@/components/forms/ContactFormClient';
import { Building2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Kontak & Lokasi Kantor - BAAK Universitas PGRI Yogyakarta',
  description: 'Alamat kantor BAAK UPY Gedung A Lantai 1 Sayap Kanan, nomor telepon, jam pelayanan loket, dan formulir pengajuan pertanyaan.',
};

export const revalidate = 60;

export default async function KontakPage() {
  const settings = await db.siteSetting.findMany({
    where: {
      key: {
        in: [
          'office_location',
          'campus_address',
          'phone',
          'email',
          'service_hours_weekday',
          'service_hours_weekend',
        ],
      },
    },
  });

  const settingsMap = settings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  const officeLocation =
    settingsMap.office_location || 'Unit 1, Gedung A, Lantai 1, Sayap Kanan';
  const campusAddress =
    settingsMap.campus_address ||
    'Kampus Pusat Universitas PGRI Yogyakarta, Jl. PGRI I Sonosewu No. 117, Kasihan, Bantul, Daerah Istimewa Yogyakarta 55182';
  const phone = settingsMap.phone || '(0274) 376808, 418077';
  const email = settingsMap.email || 'baak@upy.ac.id';
  const serviceHoursWeekday =
    settingsMap.service_hours_weekday || 'Senin – Jumat: 08.00 – 16.00 WIB (Istirahat: 12.00 – 13.00 WIB)';
  const serviceHoursWeekend =
    settingsMap.service_hours_weekend || 'Sabtu, Minggu & Hari Libur Nasional: Tutup';

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="text-xs text-slate-500 mb-1">
          <Link href="/" className="hover:text-slate-800">Beranda</Link> /{' '}
          <span className="text-[#0B2545] font-semibold">Kontak</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2545]">
          Kontak & Lokasi Pelayanan BAAK
        </h1>
        <p className="text-xs md:text-sm text-slate-600 mt-1">
          Informasi alamat kantor, waktu operasional loket tatap muka, dan kanal pengajuan bantuan administrasi akademik.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Kolom 1-2: Informasi Kantor & Petunjuk Lokasi */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-xs space-y-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#0B2545] border-b border-slate-200 pb-3 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-600" />
              Alamat Kantor & Denah Pelayanan
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs md:text-sm text-slate-700">
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide">
                  Lokasi Fisik Loket BAAK
                </span>
                <p className="font-semibold text-slate-900 leading-snug">
                  {officeLocation}
                </p>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {campusAddress}
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide">
                  Jam Layanan Tatap Muka
                </span>
                <p className="font-semibold text-slate-900">
                  {serviceHoursWeekday}
                </p>
                <p className="text-slate-500 text-xs">
                  {serviceHoursWeekend}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide">
                  Telepon Kantor
                </span>
                <p className="font-semibold text-slate-900">
                  {phone}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide">
                  Email Resmi Pelayanan
                </span>
                <p className="font-semibold text-slate-900">
                  {email}
                </p>
              </div>
            </div>

            {/* Petunjuk Arah */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xs text-xs text-slate-700 space-y-1.5">
              <strong className="font-bold text-[#0B2545]">Petunjuk Akses Loket BAAK di Kampus:</strong>
              <p>
                Masuk melalui gerbang utama Kampus Pusat UPY Sonosewu. Gedung A berada di sisi depan lapangan utama. Masuki pintu lobi lantai 1, belok ke sayap kanan untuk menuju loket pelayanan BAAK UPY.
              </p>
            </div>
          </div>
        </div>

        {/* Kolom 3: Formulir Pesan & Bantuan via WhatsApp */}
        <ContactFormClient
          whatsappNumber="6289607670806"
          whatsappDisplay="+62 896-0767-0806"
        />
      </div>
    </div>
  );
}
