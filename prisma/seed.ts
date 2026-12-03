import { PrismaClient, Role, TargetGroup, CalendarSemester, AccreditationLevel, AccreditationGrade } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient() as any;

async function main() {
  console.log('--- Memulai Seeding Data BAAK UPY ---');

  // 1. Bersihkan data lama jika ada
  await prisma.serviceProcedure.deleteMany();
  await prisma.serviceRequirement.deleteMany();
  await prisma.form.deleteMany();
  await prisma.service.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.news.deleteMany();
  await prisma.academicCalendar.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.mabaContent.deleteMany();
  await prisma.alumniContent.deleteMany();
  await prisma.accreditation.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.category.deleteMany();
  await (prisma as any).guestVisit?.deleteMany();
  await prisma.user.deleteMany();

  // 2. Buat Admin User
  const passwordHash = await bcrypt.hash('UPYartapage', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'Administrator BAAK UPY',
      email: 'baak@upy.ac.id',
      passwordHash,
      role: Role.SUPERADMIN,
    },
  });
  console.log('✓ Admin user dibuat: baak@upy.ac.id');

  // 3. Kategori Konten
  const catAkademik = await prisma.category.create({
    data: { name: 'Akademik', slug: 'akademik', type: 'GENERAL', description: 'Informasi dan layanan kegiatan akademik' },
  });
  const catRegistrasi = await prisma.category.create({
    data: { name: 'Registrasi & KRS', slug: 'registrasi-krs', type: 'GENERAL', description: 'Administrasi registrasi dan pengisian KRS' },
  });
  const catWisuda = await prisma.category.create({
    data: { name: 'Wisuda & Kelulusan', slug: 'wisuda-kelulusan', type: 'GENERAL', description: 'Pelayanan yudisium, SKL, dan wisuda' },
  });
  const catAlumni = await prisma.category.create({
    data: { name: 'Alumni & Ijazah', slug: 'alumni-ijazah', type: 'GENERAL', description: 'Pelayanan legalisir dan verifikasi ijazah' },
  });
  console.log('✓ Kategori berhasil diinisialisasi');

  // 4. Layanan Akademik Komprehensif
  const sKRS = await prisma.service.create({
    data: {
      title: 'Perubahan KRS (KPRS) & Keterlambatan KRS',
      slug: 'perubahan-krs',
      category: 'Data Akademik',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Layanan administrasi penambahan, pengurangan, atau pembatalan matakuliah setelah masa KRS resmi ditutup.',
      description: 'Layanan Kartu Perubahan Rencana Studi (KPRS) ditujukan bagi mahasiswa aktif yang perlu melakukan penyesuaian matakuliah karena bentrok jadwal, perubahan kelas, atau kuota kelas atas persetujuan Dosen Pembimbing Akademik (DPA).',
      processingTime: '1-2 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'KRS semester berjalan yang telah disetujui Dosen PA', orderIndex: 1 },
          { title: 'Formulir KPRS yang ditandatangani Dosen PA dan Kaprodi', orderIndex: 2 },
          { title: 'Bukti pembayaran SPP/UKT semester aktif', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Konsultasi Dosen PA', description: 'Temui Dosen Pembimbing Akademik untuk mendapatkan persetujuan perubahan matakuliah.' },
          { stepNumber: 2, title: 'Unduh & Isi Formulir', description: 'Unduh formulir permohonan KPRS dari portal BAAK dan isi matakuliah yang ingin ditambah/dihapus.' },
          { stepNumber: 3, title: 'Pengesahan Kaprodi', description: 'Mintakan tanda tangan dan persetujuan dari Ketua Program Studi terkait.' },
          { stepNumber: 4, title: 'Penyerahan ke BAAK', description: 'Kirimkan berkas ke loket BAAK (Gedung A Lantai 1) atau unggah melalui sistem portal akademik.' },
        ],
      },
    },
  });

  const sCuti = await prisma.service.create({
    data: {
      title: 'Pengajuan Cuti Akademik',
      slug: 'cuti-akademik',
      category: 'Mahasiswa',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Penghentian sementara studi secara resmi dengan izin Rektor melalui BAAK.',
      description: 'Mahasiswa yang berhalangan mengikuti kegiatan perkuliahan karena alasan kesehatan, dinas kerja, atau kepentingan pribadi yang mendesak wajib mengajukan Cuti Akademik agar status studi tidak drop out dan masa studi tidak terhitung.',
      processingTime: '3-5 Hari Kerja',
      cost: 'Sesuai ketentuan SPP Cuti di BAKU',
      requirements: {
        create: [
          { title: 'Telah menempuh studi aktif minimal 2 semester awal', orderIndex: 1 },
          { title: 'Bebas tunggakan biaya perkuliahan di BAKU', orderIndex: 2 },
          { title: 'Surat persetujuan orang tua/wali bermaterai', orderIndex: 3 },
          { title: 'Surat rekomendasi Kaprodi dan Dekan Fakultas', orderIndex: 4 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Pemeriksaan Prasyarat', description: 'Pastikan sudah menyelesaikan 2 semester pertama dan menyelesaikan administrasi keuangan di BAKU.' },
          { stepNumber: 2, title: 'Pengisian Formulir Cuti', description: 'Unduh Formulir Pengajuan Cuti Akademik dan lengkapi alasan cuti.' },
          { stepNumber: 3, title: 'Rekomendasi Fakultas', description: 'Minta tanda tangan Kaprodi dan Dekan Fakultas Anda.' },
          { stepNumber: 4, title: 'Penerbitan SK Cuti', description: 'BAAK memproses penerbitan Surat Keputusan Cuti Akademik resmi dari Rektorat.' },
        ],
      },
    },
  });

  const sAktif = await prisma.service.create({
    data: {
      title: 'Pengajuan Aktif Kembali Pasca Cuti',
      slug: 'aktif-kembali',
      category: 'Mahasiswa',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Layanan pengaktifan kembali status perkuliahan mahasiswa setelah masa cuti akademik berakhir.',
      description: 'Mahasiswa yang telah selesai menjalani masa cuti wajib mengurus pengaktifan kembali sebelum masa pengisian KRS semester baru dimulai agar akun SIAK/Satria dapat dibuka kembali.',
      processingTime: '2-3 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Salinan Surat Keputusan Cuti Akademik sebelumnya', orderIndex: 1 },
          { title: 'Formulir permohonan aktif kembali yang telah disetujui Kaprodi', orderIndex: 2 },
          { title: 'Bukti pembayaran biaya registrasi semester aktif dari bank/BAKU', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Pembayaran Registrasi', description: 'Lakukan pembayaran registrasi semester baru sesuai tagihan di bank mitra atau loket BAKU.' },
          { stepNumber: 2, title: 'Pengajuan Berkas ke BAAK', description: 'Serahkan formulir aktif kembali beserta SK Cuti lampau ke loket BAAK.' },
          { stepNumber: 3, title: 'Buka Kunci Akun Akademik', description: 'Operator BAAK membuka status aktif mahasiswa pada sistem pangkalan data dan SIAK/Satria.' },
        ],
      },
    },
  });

  const sKTM = await prisma.service.create({
    data: {
      title: 'Kartu Tanda Mahasiswa (KTM) & KTM Sementara',
      slug: 'ktm',
      category: 'Mahasiswa',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Penerbitan Kartu Tanda Mahasiswa baru, surat pengganti KTM sementara, dan penggantian akibat hilang/rusak.',
      description: 'KTM merupakan bukti identitas sah mahasiswa Universitas PGRI Yogyakarta yang digunakan untuk akses perpustakaan, ujian semester, serta administrasi kampus.',
      processingTime: '1 Hari (KTM Sementara) / 7-14 Hari (KTM Fisik)',
      cost: 'Sesuai ketentuan penggantian kartu hilang',
      requirements: {
        create: [
          { title: 'Surat Keterangan Kehilangan dari Kepolisian (jika hilang)', orderIndex: 1 },
          { title: 'Bukti pembayaran biaya cetak ulang KTM', orderIndex: 2 },
          { title: 'Pas foto formal latar belakang merah/biru ukuran 3x4', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Lapor Kehilangan / Kerusakan', description: 'Siapkan surat kepolisian jika KTM hilang atau tunjukkan fisik kartu jika patah/rusak.' },
          { stepNumber: 2, title: 'Pembayaran Cetak Ulang', description: 'Bayar biaya administrasi penggantian kartu di loket keuangan BAKU.' },
          { stepNumber: 3, title: 'Klaim KTM Sementara', description: 'Loket BAAK menerbitkan KTM Sementara bertanda tangan dan cap resmi untuk keperluan mendesak.' },
        ],
      },
    },
  });

  const sSKL = await prisma.service.create({
    data: {
      title: 'Surat Keterangan Lulus (SKL)',
      slug: 'skl',
      category: 'Wisuda',
      targetGroup: TargetGroup.ALUMNI,
      summary: 'Penerbitan surat keterangan resmi kelulusan setelah mahasiswa dinyatakan lulus yudisium.',
      description: 'Surat Keterangan Lulus (SKL) diterbitkan bagi calon wisudawan yang telah lulus yudisium namun belum menerima ijazah fisik. SKL sah digunakan untuk melamar pekerjaan atau keperluan studi lanjut.',
      processingTime: '2-3 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Berita Acara Yudisium dari Program Studi/Fakultas', orderIndex: 1 },
          { title: 'Surat Bebas Perpustakaan UPY', orderIndex: 2 },
          { title: 'Surat Bebas Keuangan dari BAKU UPY', orderIndex: 3 },
          { title: 'Bukti Penyerahan Naskah Skripsi/Tesis ke Perpustakaan', orderIndex: 4 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Verifikasi Yudisium', description: 'Pastikan Anda telah resmi dinyatakan lulus pada rapat yudisium fakultas.' },
          { stepNumber: 2, title: 'Isi Formulir Permohonan SKL', description: 'Lengkapi formulir permohonan SKL di loket BAAK atau sistem pengajuan online.' },
          { stepNumber: 3, title: 'Pengambilan Berkas', description: 'SKL fisik dapat diambil di loket BAAK Gedung A Lantai 1 dengan menunjukkan KTM/identitas.' },
        ],
      },
    },
  });

  const sSKPI = await prisma.service.create({
    data: {
      title: 'Surat Keterangan Pendamping Ijazah (SKPI)',
      slug: 'skpi',
      category: 'Wisuda',
      targetGroup: TargetGroup.ALUMNI,
      summary: 'Dokumen resmi berisi rekam jejak capaian pembelajaran, sertifikasi kompetensi, dan prestasi mahasiswa.',
      description: 'SKPI diterbitkan mendampingi ijazah dan transkrip nilai sebagai bukti kompetensi tambahan dan prestasi non-akademik selama menempuh pendidikan di Universitas PGRI Yogyakarta.',
      processingTime: '5-7 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Salinan Ijazah atau SKL', orderIndex: 1 },
          { title: 'Sertifikat keikutsertaan organisasi/kepanitiaan yang disahkan', orderIndex: 2 },
          { title: 'Sertifikat uji kompetensi/profesi dan pelatihan berlisensi', orderIndex: 3 },
          { title: 'Sertifikat kejuaraan/penghargaan akademik maupun minat bakat', orderIndex: 4 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Input Portofolio Prestasi', description: 'Unggah bukti sertifikat melalui sistem tracer/portal kemahasiswaan.' },
          { stepNumber: 2, title: 'Verifikasi Wakil Dekan Bidang Kemahasiswaan', description: 'Pemeriksaan validitas berkas prestasi oleh pimpinan fakultas.' },
          { stepNumber: 3, title: 'Penerbitan SKPI', description: 'BAAK mencetak naskah SKPI dwibahasa (Indonesia & Inggris) bersamaan dengan ijazah wisuda.' },
        ],
      },
    },
  });

  const sLegalisir = await prisma.service.create({
    data: {
      title: 'Legalisir Ijazah & Transkrip Nilai',
      slug: 'legalisir',
      category: 'Alumni',
      targetGroup: TargetGroup.ALUMNI,
      summary: 'Pelayanan pengesahan salinan fotokopi ijazah, transkrip nilai, dan sertifikat akreditasi program studi.',
      description: 'Alumni yang memerlukan salinan ijazah atau transkrip nilai berlegalisir stempel basah dapat mengajukan permohonan ke BAAK dengan membawa dokumen asli untuk pencocokan.',
      processingTime: '1-3 Hari Kerja',
      cost: 'Sesuai tarif per lembar yang berlaku di universitas',
      requirements: {
        create: [
          { title: 'Membawa Ijazah dan Transkrip Nilai ASLI untuk verifikasi', orderIndex: 1 },
          { title: 'Fotokopi ijazah/transkrip yang rapi dan jelas (maksimal 10 lembar)', orderIndex: 2 },
          { title: 'Bukti pembayaran administrasi legalisir di kasir BAKU', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Pemeriksaan Dokumen', description: 'Tunjukkan ijazah/transkrip asli kepada petugas loket BAAK untuk pencocokan nomor seri.' },
          { stepNumber: 2, title: 'Pembayaran di BAKU', description: 'Lakukan pembayaran di loket keuangan BAKU sesuai jumlah lembar yang dilegalisir.' },
          { stepNumber: 3, title: 'Penandatanganan & Cap', description: 'Dokumen diajukan ke Wakil Rektor I / Kepala Biro untuk tandatangan dan stempel basah BAAK.' },
        ],
      },
    },
  });

  const sVerifikasi = await prisma.service.create({
    data: {
      title: 'Verifikasi Ijazah & Validasi Alumni',
      slug: 'verifikasi-ijazah',
      category: 'Alumni',
      targetGroup: TargetGroup.UMUM,
      summary: 'Layanan pengecekan keabsahan ijazah lulusan UPY untuk instansi pemerintah, BUMN, dan perusahaan swasta.',
      description: 'Lembaga, perusahaan, atau instansi yang memerlukan konfirmasi resmi mengenai keaslian ijazah calon karyawan lulusan Universitas PGRI Yogyakarta dapat mengajukan permohonan verifikasi tertulis kepada BAAK.',
      processingTime: '2-4 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Surat permohonan resmi berkop instansi/perusahaan pengirim', orderIndex: 1 },
          { title: 'Salinan ijazah dan transkrip nilai yang diverifikasi', orderIndex: 2 },
          { title: 'Surat kuasa / persetujuan dari alumni bersangkutan', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Pengiriman Berkas', description: 'Kirim surat resmi via email ke baak@upy.ac.id atau antar langsung ke Gedung A Lantai 1.' },
          { stepNumber: 2, title: 'Validasi Basis Data PDDIKTI & Buku Induk', description: 'Tim verifikasi BAAK mencocokkan nomor PIN ijazah, NIM, dan arsip buku induk kelulusan.' },
          { stepNumber: 3, title: 'Penerbitan Surat Balasan', description: 'BAAK menerbitkan surat keterangan resmi keabsahan ijazah yang ditujukan kepada instansi pemohon.' },
        ],
      },
    },
  });

  const sPerbaikanData = await prisma.service.create({
    data: {
      title: 'Perbaikan Data Akademik & PDDIKTI',
      slug: 'perbaikan-data',
      category: 'Data Akademik',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Penyesuaian data identitas nama, tempat tanggal lahir, NIK, dan nama ibu kandung pada sistem UPY dan PDDIKTI.',
      description: 'Bagi mahasiswa atau alumni yang datanya tidak sesuai antara ijazah, KTP, Akta Kelahiran, dan data forlap PDDIKTI, BAAK memfasilitasi proses validasi dan pengajuan perubahan data mahasiswa (PDM) ke Kemendikbudristek.',
      processingTime: '7-14 Hari Kerja (tergantung persetujuan LLDIKTI V)',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Salinan Akta Kelahiran / Surat Kenal Lahir', orderIndex: 1 },
          { title: 'Salinan Kartu Keluarga (KK) dan e-KTP terbaru', orderIndex: 2 },
          { title: 'Salinan Ijazah Terakhir (SMA/SMK bagi mahasiswa, atau Ijazah UPY bagi alumni)', orderIndex: 3 },
          { title: 'Formulir Permohonan Perbaikan Data PDDIKTI BAAK', orderIndex: 4 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Pemeriksaan Data Mandiri', description: 'Cek data Anda pada situs pddikti.kemdikbud.go.id untuk mengetahui elemen data yang keliru.' },
          { stepNumber: 2, title: 'Penyerahan Dokumen Pendukung', description: 'Bawa seluruh berkas asli dan fotokopi ke loket operator PDDIKTI BAAK UPY.' },
          { stepNumber: 3, title: 'Pengusulan PDM di Feeder', description: 'Operator BAAK mengajukan revisi data melalui sistem Neo Feeder ke LLDIKTI Wilayah V.' },
        ],
      },
    },
  });

  const sUploadNilai = await prisma.service.create({
    data: {
      title: 'Pengajuan Upload Nilai (Dosen / Program Studi)',
      slug: 'upload-nilai',
      category: 'Data Akademik',
      targetGroup: TargetGroup.DOSEN,
      summary: 'Layanan pembukaan akses dan permohonan unggah nilai susulan bagi dosen pengampu matakuliah.',
      description: 'Dosen pengampu yang memerlukan pembukaan kembali portal nilai karena batas waktu sistem terlewati atau perbaikan nilai ujian susulan wajib mengajukan surat resmi yang diketahui Ketua Program Studi.',
      processingTime: '1-2 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Surat permohonan upload nilai bertandatangan Dosen Pengampu dan Kaprodi', orderIndex: 1 },
          { title: 'Daftar Presensi dan Nilai Akhir (DPNA) lengkap', orderIndex: 2 },
          { title: 'Dokumen justifikasi keterlambatan penginputan nilai', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Persetujuan Kaprodi', description: 'Dosen menyiapkan formulir upload nilai dan meminta persetujuan Ketua Program Studi.' },
          { stepNumber: 2, title: 'Disposisi BAAK', description: 'Kirimkan berkas ke BAAK untuk mendapatkan persetujuan pembukaan sistem input.' },
          { stepNumber: 3, title: 'Sinkronisasi Nilai', description: 'Operator BAAK membuka akses penginputan atau melakukan import DPNA ke pangkalan data.' },
        ],
      },
    },
  });

  const sPenghapusanNilai = await prisma.service.create({
    data: {
      title: 'Permohonan Penghapusan Nilai Matakuliah',
      slug: 'penghapusan-nilai',
      category: 'Data Akademik',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Layanan penghapusan nilai matakuliah pilihan berlebih menjelang yudisium kelulusan.',
      description: 'Mahasiswa tingkat akhir yang memiliki jumlah SKS melebihi ketentuan kurikulum minimal dapat mengajukan penghapusan matakuliah pilihan bernilai rendah dengan catatan tidak menghapus matakuliah wajib kurikulum.',
      processingTime: '2-3 Hari Kerja',
      cost: 'Gratis',
      requirements: {
        create: [
          { title: 'Transkrip nilai sementara yang telah diverifikasi Kaprodi', orderIndex: 1 },
          { title: 'Formulir permohonan penghapusan nilai bertanda tangan DPA dan Kaprodi', orderIndex: 2 },
          { title: 'Jumlah SKS sisa setelah dihapus tetap memenuhi batas minimal kelulusan (>= 144 SKS untuk S1)', orderIndex: 3 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Konsultasi Kurikulum', description: 'Pastikan dengan Dosen PA bahwa matakuliah yang dihapus bukan merupakan matakuliah wajib prodi.' },
          { stepNumber: 2, title: 'Pengajuan Berkas', description: 'Serahkan formulir penghapusan nilai ke loket BAAK.' },
          { stepNumber: 3, title: 'Pembaruan Transkrip', description: 'BAAK memperbarui transkrip nilai akademik mahasiswa pada sistem pangkalan data.' },
        ],
      },
    },
  });

  const sPengunduranDiri = await prisma.service.create({
    data: {
      title: 'Pengajuan Pengunduran Diri Mahasiswa',
      slug: 'pengunduran-diri',
      category: 'Mahasiswa',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Proses administrasi resmi pemberhentian status mahasiswa atas permintaan sendiri.',
      description: 'Mahasiswa yang tidak dapat melanjutkan studi di Universitas PGRI Yogyakarta wajib mengajukan pengunduran diri secara tertulis untuk memperoleh Surat Keterangan Pernah Kuliah dan transkrip nilai resmi.',
      processingTime: '3-5 Hari Kerja',
      cost: 'Gratis (harus melunasi seluruh kewajiban keuangan)',
      requirements: {
        create: [
          { title: 'Surat permohonan pengunduran diri bermaterai Rp 10.000 ditandatangani orang tua/wali', orderIndex: 1 },
          { title: 'Surat bebas perpustakaan dan laboratorium', orderIndex: 2 },
          { title: 'Surat bebas administrasi keuangan dari BAKU', orderIndex: 3 },
          { title: 'Pengembalian KTM asli ke BAAK', orderIndex: 4 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Kelengkapan Surat Bebas', description: 'Urus surat bebas tanggungan perpustakaan, fakultas, dan keuangan di unit terkait.' },
          { stepNumber: 2, title: 'Penyerahan ke Dekanat & BAAK', description: 'Serahkan berkas ke dekanat fakultas untuk rekomendasi dan diteruskan ke BAAK.' },
          { stepNumber: 3, title: 'Penerbitan SK Rektor', description: 'BAAK memproses Surat Keputusan Rektor tentang Pemberhentian Studi Atas Permintaan Sendiri.' },
        ],
      },
    },
  });

  const sPindahKuliah = await prisma.service.create({
    data: {
      title: 'Pengajuan Pindah Kuliah / Mutasi Studi',
      slug: 'pindah-kuliah',
      category: 'Mahasiswa',
      targetGroup: TargetGroup.MAHASISWA,
      summary: 'Layanan administrasi kepindahan mahasiswa keluar ke perguruan tinggi lain atau pindah program studi internal.',
      description: 'Layanan penerbitan berkas akademik kepindahan bagi mahasiswa yang akan melanjutkan studi ke perguruan tinggi lain atau mutasi program studi di lingkungan internal Universitas PGRI Yogyakarta.',
      processingTime: '3-7 Hari Kerja',
      cost: 'Sesuai ketentuan mutasi akademik',
      requirements: {
        create: [
          { title: 'Surat penerimaan (LoA) dari perguruan tinggi tujuan (untuk pindah keluar)', orderIndex: 1 },
          { title: 'Surat persetujuan orang tua/wali bermaterai', orderIndex: 2 },
          { title: 'Surat bebas administrasi keuangan dan perpustakaan', orderIndex: 3 },
          { title: 'Transkrip nilai sementara yang telah ditempuh', orderIndex: 4 },
        ],
      },
      procedures: {
        create: [
          { stepNumber: 1, title: 'Pemeriksaan Prasyarat', description: 'Konsultasikan rencana pindah studi dengan Dosen PA dan Ketua Program Studi asal.' },
          { stepNumber: 2, title: 'Pengajuan Berkas', description: 'Lengkapi formulir kepindahan beserta surat bebas tanggungan kampus.' },
          { stepNumber: 3, title: 'Penerbitan Surat Keterangan Pindah', description: 'BAAK menerbitkan surat keterangan pindah resmi dan transkrip nilai yang telah dilegalisasi.' },
        ],
      },
    },
  });

  console.log('✓ 13 Layanan Akademik Utama berhasil dibuat lengkap dengan syarat & prosedur');

  // 5. 19 Formulir Resmi dari BAAK Box
  const formCatalog = [
    { code: 'FM-BAAK-01', title: 'Persyaratan Yudisium Sarjana (S1)', slug: 'persyaratan-yudisium-s1', audience: TargetGroup.MAHASISWA, serviceId: sSKL.id, desc: 'Daftar kelengkapan berkas pendaftaran yudisium sarjana program strata 1.' },
    { code: 'FM-BAAK-02', title: 'Persyaratan Yudisium Magister (S2)', slug: 'persyaratan-yudisium-s2', audience: TargetGroup.MAHASISWA, serviceId: sSKL.id, desc: 'Daftar kelengkapan berkas pendaftaran yudisium pascasarjana program magister.' },
    { code: 'FM-BAAK-03', title: 'Cek Data Mahasiswa di PDDIKTI', slug: 'cek-data-pddikti', audience: TargetGroup.MAHASISWA, serviceId: sPerbaikanData.id, desc: 'Petunjuk dan lembar verifikasi data mahasiswa pada Pangkalan Data Pendidikan Tinggi.' },
    { code: 'FM-BAAK-04', title: 'Pengajuan Terlambat KRS Skripsi dan Tesis', slug: 'terlambat-krs-skripsi-tesis', audience: TargetGroup.MAHASISWA, serviceId: sKRS.id, desc: 'Formulir permohonan KRS susulan khusus matakuliah skripsi (S1) dan tesis (S2).' },
    { code: 'FM-BAAK-05', title: 'Pengajuan Terlambat KRS', slug: 'pengajuan-terlambat-krs', audience: TargetGroup.MAHASISWA, serviceId: sKRS.id, desc: 'Formulir permohonan pengisian KRS setelah masa jadwal reguler ditutup.' },
    { code: 'FM-BAAK-06', title: 'Pengajuan Perubahan KRS (KPRS)', slug: 'pengajuan-perubahan-krs', audience: TargetGroup.MAHASISWA, serviceId: sKRS.id, desc: 'Formulir penambahan, pengurangan, atau penggantian matakuliah semester berjalan.' },
    { code: 'FM-BAAK-07', title: 'Pengajuan Cuti Akademik', slug: 'pengajuan-cuti-akademik', audience: TargetGroup.MAHASISWA, serviceId: sCuti.id, desc: 'Formulir resmi permohonan izin cuti studi sementara yang diketahui Kaprodi dan Dekan.' },
    { code: 'FM-BAAK-08', title: 'Pengajuan Aktif Kembali', slug: 'pengajuan-aktif-kembali', audience: TargetGroup.MAHASISWA, serviceId: sAktif.id, desc: 'Formulir pengaktifan kembali status mahasiswa setelah selesai masa cuti akademik.' },
    { code: 'FM-BAAK-09', title: 'Pengajuan Upload Nilai', slug: 'pengajuan-upload-nilai', audience: TargetGroup.DOSEN, serviceId: sUploadNilai.id, desc: 'Formulir dosen pengampu untuk permohonan unggah nilai susulan atau perbaikan DPNA.' },
    { code: 'FM-BAAK-10', title: 'Permohonan Penghapusan Nilai', slug: 'permohonan-penghapusan-nilai', audience: TargetGroup.MAHASISWA, serviceId: sPenghapusanNilai.id, desc: 'Formulir permohonan penghapusan nilai matakuliah pilihan berlebih menjelang kelulusan.' },
    { code: 'FM-BAAK-11', title: 'Pengajuan Pengunduran Diri', slug: 'pengajuan-pengunduran-diri', audience: TargetGroup.MAHASISWA, serviceId: sPengunduranDiri.id, desc: 'Formulir resmi berhenti kuliah atas permintaan sendiri beserta persetujuan orang tua.' },
    { code: 'FM-BAAK-12', title: 'Pengajuan Pindah Kuliah', slug: 'pengajuan-pindah-kuliah', audience: TargetGroup.MAHASISWA, serviceId: sPindahKuliah.id, desc: 'Formulir mutasi mahasiswa ke perguruan tinggi lain atau antar program studi di UPY.' },
    { code: 'FM-BAAK-13', title: 'Permohonan Surat Keterangan Lulus (SKL)', slug: 'permohonan-skl', audience: TargetGroup.ALUMNI, serviceId: sSKL.id, desc: 'Formulir permohonan penerbitan surat keterangan lulus pasca yudisium.' },
    { code: 'FM-BAAK-14', title: 'Permohonan Fotocopy Ijazah / Transkrip Nilai', slug: 'permohonan-fotocopy-ijazah-transkrip', audience: TargetGroup.ALUMNI, serviceId: sLegalisir.id, desc: 'Formulir legalisir dan permohonan salinan ijazah atau transkrip akademik terlegalisasi.' },
    { code: 'FM-BAAK-15', title: 'Permohonan Surat Keterangan Ijazah / Transkrip / Akta Hilang atau Rusak', slug: 'surat-keterangan-ijazah-hilang', audience: TargetGroup.ALUMNI, serviceId: sPerbaikanData.id, desc: 'Formulir penerbitan surat keterangan pengganti atas dokumen kelulusan yang hilang atau musnah.' },
    { code: 'FM-BAAK-16', title: 'Permohonan Surat Keterangan Tidak Terdaftar di PDDIKTI', slug: 'surat-keterangan-tidak-terdaftar-pddikti', audience: TargetGroup.ALUMNI, serviceId: sPerbaikanData.id, desc: 'Formulir penerbitan surat keterangan keabsahan bagi lulusan sebelum era sistem PDDIKTI online.' },
    { code: 'FM-BAAK-17', title: 'Permohonan Surat Keterangan Kesalahan Data di Ijazah / Transkrip', slug: 'surat-keterangan-kesalahan-data', audience: TargetGroup.ALUMNI, serviceId: sPerbaikanData.id, desc: 'Formulir pengajuan ralat data bila terdapat ketidaksesuaian penulisan nama/TTL pada dokumen kelulusan.' },
    { code: 'FM-BAAK-18', title: 'Permohonan Grade Scale Transkrip Nilai', slug: 'grade-scale-transkrip', audience: TargetGroup.ALUMNI, serviceId: sLegalisir.id, desc: 'Formulir permohonan konversi skala penilaian transkrip untuk keperluan studi lanjut ke luar negeri.' },
    { code: 'FM-BAAK-19', title: 'Permohonan Verifikasi Ijazah', slug: 'permohonan-verifikasi-ijazah', audience: TargetGroup.UMUM, serviceId: sVerifikasi.id, desc: 'Formulir pengecekan dan validasi keaslian ijazah bagi instansi/perusahaan penguji.' },
  ];

  for (const f of formCatalog) {
    await prisma.form.create({
      data: {
        code: f.code,
        title: f.title,
        slug: f.slug,
        description: f.desc,
        targetAudience: f.audience,
        serviceId: f.serviceId,
        fileName: `${f.code}_${f.slug}.pdf`,
        fileUrl: `/documents/forms/${f.slug}.pdf`,
        externalUrl: 'https://sites.google.com/view/baakbox/home?pli=1&authuser=0',
        instructions: 'Unduh berkas PDF, isi dengan tinta hitam/ketik komputer, lengkapi tanda tangan pejabat terkait, dan serahkan ke loket BAAK UPY.',
      },
    });
  }
  console.log('✓ 19 Formulir Resmi BAAK Box berhasil diinisialisasi');

  // 6. Kalender Akademik 2025/2026
  const calendarEvents = [
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Registrasi & Pembayaran SPP/UKT Semester Ganjil', start: new Date('2025-08-01'), end: new Date('2025-08-22'), desc: 'Pembayaran melalui loket BAKU atau bank mitra UPY.', highlight: true },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Masa Pengisian KRS Semester Ganjil', start: new Date('2025-08-18'), end: new Date('2025-08-29'), desc: 'Pengisian KRS online melalui SIAK/Satria dengan persetujuan Dosen PA.', highlight: true },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Awal Perkuliahan Semester Ganjil', start: new Date('2025-09-08'), end: new Date('2025-09-08'), desc: 'Dimulainya perkuliahan tatap muka & daring semester ganjil.', highlight: false },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Masa Perubahan KRS (KPRS)', start: new Date('2025-09-15'), end: new Date('2025-09-22'), desc: 'Kesempatan penambahan atau pembatalan matakuliah di loket BAAK.', highlight: false },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Ujian Tengah Semester (UTS) Ganjil', start: new Date('2025-10-27'), end: new Date('2025-11-07'), desc: 'Pelaksanaan evaluasi tengah semester.', highlight: false },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Batas Akhir Pengajuan Cuti Akademik', start: new Date('2025-11-14'), end: new Date('2025-11-14'), desc: 'Batas akhir berkas pengajuan cuti diterima di BAAK.', highlight: true },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Ujian Akhir Semester (UAS) Ganjil', start: new Date('2026-01-05'), end: new Date('2026-01-16'), desc: 'Pelaksanaan evaluasi akhir semester.', highlight: false },
    { year: '2025/2026', sem: CalendarSemester.GANJIL, event: 'Batas Akhir Unggah Nilai Semester Ganjil oleh Dosen', start: new Date('2026-01-30'), end: new Date('2026-01-30'), desc: 'Penutupan portal input nilai semester ganjil.', highlight: true },
    { year: '2025/2026', sem: CalendarSemester.GENAP, event: 'Registrasi & Pembayaran SPP Semester Genap', start: new Date('2026-02-02'), end: new Date('2026-02-20'), desc: 'Pembayaran biaya studi semester genap.', highlight: true },
    { year: '2025/2026', sem: CalendarSemester.GENAP, event: 'Masa Pengisian KRS Semester Genap', start: new Date('2026-02-16'), end: new Date('2026-02-27'), desc: 'Pengisian KRS semester genap online.', highlight: true },
    { year: '2025/2026', sem: CalendarSemester.GENAP, event: 'Awal Perkuliahan Semester Genap', start: new Date('2026-03-02'), end: new Date('2026-03-02'), desc: 'Awal perkuliahan efektif semester genap.', highlight: false },
    { year: '2025/2026', sem: CalendarSemester.GENAP, event: 'Wisuda Sarjana & Magister Periode I Tahun 2026', start: new Date('2026-04-18'), end: new Date('2026-04-18'), desc: 'Upacara wisuda resmi di Auditorium UPY.', highlight: true },
  ];

  for (const c of calendarEvents) {
    await prisma.academicCalendar.create({
      data: {
        academicYear: c.year,
        semester: c.sem,
        eventName: c.event,
        startDate: c.start,
        endDate: c.end,
        description: c.desc,
        isHighlighted: c.highlight,
        pdfUrl: '/documents/kalender_akademik_upy_2025_2026.pdf',
      },
    });
  }
  console.log('✓ Kalender Akademik 2025/2026 berhasil dimuat');

  // 7. Tanya Jawab (FAQ) Berbasis BAAK Box
  const faqs = [
    { q: 'Apa itu BAAK UPY dan di mana kantor pelayanannya?', a: 'Biro Administrasi Akademik (BAAK) adalah unit pelaksana teknis yang menangani administrasi akademik, registrasi kemahasiswaan, kurikulum, ijazah, dan wisuda di Universitas PGRI Yogyakarta. Kantor BAAK bertempat di Gedung A Lantai 1 Sayap Kanan Kampus Pusat UPY, Jl. PGRI I Sonosewu No. 117.', cat: 'Umum' },
    { q: 'Bagaimana jam pelayanan tatap muka di BAAK UPY?', a: 'Pelayanan tatap muka loket BAAK buka setiap hari kerja Senin – Jumat, pukul 08.00 – 16.00 WIB (istirahat pukul 12.00 – 13.00 WIB). Hari Sabtu, Minggu, dan tanggal merah nasional libur.', cat: 'Umum' },
    { q: 'Bagaimana alur pengisian KRS bagi mahasiswa?', a: 'Alur resmi pengisian KRS: (1) Bayar SPP/UKT di bank mitra atau loket BAKU; (2) Dapatkan validasi/PIN pembayaran; (3) Konsultasi rencana studi ke Dosen PA; (4) Login ke portal SIAK/Satria UPY; (5) Pilih kelas dan matakuliah; (6) Simpan dan cetak KRS rangkap dua untuk disahkan Dosen PA.', cat: 'KRS' },
    { q: 'Apa syarat dan batas maksimal pengajuan cuti akademik?', a: 'Mahasiswa berhak cuti setelah menyelesaikan studi aktif minimal 2 semester pertama. Pengajuan cuti maksimal 1 semester per surat, dapat diperpanjang maksimal 2 semester berturut-turut, dan total cuti selama masa studi maksimal 4 semester.', cat: 'Cuti' },
    { q: 'Bagaimana cara verifikasi ijazah lulusan UPY untuk instansi luar?', a: 'Instansi/perusahaan dapat mengirimkan surat permohonan resmi berkop surat dengan melampirkan fotokopi ijazah & transkrip ke email baak@upy.ac.id atau mengirim via pos ke BAAK Gedung A UPY. BAAK akan membalas dengan surat konfirmasi keabsahan resmi.', cat: 'Ijazah' },
    { q: 'Bagaimana cara memperbaiki kesalahan data nama atau TTL di PDDIKTI?', a: 'Pemohon mengisi formulir permohonan ralat data PDDIKTI di loket BAAK dengan melampirkan KTP, Kartu Keluarga, Akta Kelahiran asli & fotokopi, serta Ijazah SMA/S1. Operator BAAK akan mengajukan perubahan data melalui sistem Neo Feeder LLDIKTI V.', cat: 'PDDIKTI' },
    { q: 'Apa perbedaan KTM Sementara dan KTM Asli?', a: 'KTM Sementara berupa surat keterangan berfoto dan bertanda tangan resmi dari BAAK yang berfungsi sebagai identitas darurat saat KTM asli hilang/rusak atau sedang dalam proses cetak perbankan.', cat: 'Umum' },
    { q: 'Bagaimana alur pengurusan Surat Keterangan Lulus (SKL)? a: Mahasiswa yang telah diyudisium mengunggah/menyerahkan Berita Acara Yudisium, surat bebas perpustakaan, bebas BAKU, dan bukti penyerahan skripsi ke loket BAAK. SKL dapat diterbitkan dalam 2-3 hari kerja.', a: 'Mahasiswa yang telah diyudisium menyerahkan Berita Acara Yudisium, surat bebas perpustakaan, bebas BAKU, dan bukti penyerahan skripsi ke loket BAAK. SKL diterbitkan dalam 2-3 hari kerja.', cat: 'Ijazah' },
  ];

  for (let i = 0; i < faqs.length; i++) {
    await prisma.fAQ.create({
      data: {
        question: faqs[i].q,
        answer: faqs[i].a,
        category: faqs[i].cat,
        orderIndex: i + 1,
      },
    });
  }
  console.log('✓ Data FAQ dari BAAK Box berhasil dimuat');

  // 8. Konten Pojok Maba (Mahasiswa Baru)
  await prisma.mabaContent.create({
    data: {
      title: 'Panduan Pengisian KRS: Sistem Baru PPTIK vs SIAK',
      slug: 'panduan-krs-maba',
      category: 'KRS',
      summary: 'Penjelasan penting alur pengisian KRS bagi mahasiswa baru serta pembagian penggunaan portal akademik.',
      content: `### Penting Bagi Mahasiswa Baru UPY
Bagi mahasiswa baru, pengisian Kartu Rencana Studi (KRS) pada semester 1 dilakukan secara paket otomatis oleh Program Studi masing-masing setelah menyelesaikan registrasi keuangan di BAKU. 

Mulai semester 2 dan seterusnya, pengisian KRS dilakukan mandiri oleh mahasiswa melalui portal akademik resmi kampus:
1. Pastikan Anda telah mengaktifkan akun SSO **SYNTHESIS UPY** yang diberikan saat registrasi PMB.
2. Konsultasikan pemilihan kelas dan jadwal dengan Dosen Pembimbing Akademik (DPA).
3. Jadwal KRS wajib dipatuhi. Keterlambatan pengisian KRS mengharuskan pengajuan surat permohonan terlambat KRS ke BAAK.`,
      orderIndex: 1,
    },
  });

  await prisma.mabaContent.create({
    data: {
      title: 'Kamus Istilah Akademik UPY (Glosarium Maba)',
      slug: 'kamus-istilah-akademik',
      category: 'KAMUS',
      summary: 'Daftar istilah akademik penting yang wajib dipahami oleh seluruh mahasiswa baru UPY.',
      content: `### Istilah Penting di Lingkungan Akademik UPY
- **SKS (Satuan Kredit Semester)**: Bobot pembelajaran matakuliah. 1 SKS perkuliahan setara dengan 50 menit tatap muka, 60 menit tugas terstruktur, dan 60 menit belajar mandiri per minggu.
- **KRS (Kartu Rencana Studi)**: Formulir perencanaan matakuliah yang diambil pada semester berjalan.
- **KHS (Kartu Hasil Studi)**: Lembar laporan hasil perolehan nilai matakuliah setelah satu semester selesai.
- **IP & IPK**: Indeks Prestasi (semester) dan Indeks Prestasi Kumulatif (gabungan seluruh semester).
- **DPA (Dosen Pembimbing Akademik)**: Dosen yang bertugas mendampingi dan mengarahkan rencana studi mahasiswa selama masa perkuliahan.
- **BAAK**: Biro Administrasi Akademik yang berlokasi di Gedung A Lantai 1 Sayap Kanan.
- **BAKU**: Biro Administrasi Keuangan Universitas yang melayani validasi pembayaran SPP.
- **PPTIK**: Pusat Pelayanan Teknologi Informasi dan Komunikasi yang mengelola akun SSO dan server kampus.`,
      orderIndex: 2,
    },
  });

  await prisma.mabaContent.create({
    data: {
      title: 'Pedoman Kelulusan & Syarat Predikat Cumlaude',
      slug: 'syarat-predikat-cumlaude',
      category: 'PEDOMAN',
      summary: 'Ketentuan predikat kelulusan Dengan Pujian (Cumlaude), Sangat Memuaskan, dan Memuaskan di UPY.',
      content: `### Ketentuan Predikat Kelulusan Program Sarjana (S1) UPY
1. **Dengan Pujian (Cumlaude)**:
   - IPK minimal 3.51 sampai dengan 4.00.
   - Masa studi maksimal 4,0 tahun (8 semester) untuk program S1.
   - Tidak pernah mengulang matakuliah atau mendapatkan nilai di bawah B.
   - Tidak pernah menjalani cuti akademik.
2. **Sangat Memuaskan**:
   - IPK 3.01 sampai dengan 3.50, atau IPK > 3.50 yang masa studinya melebihi 4 tahun.
3. **Memuaskan**:
   - IPK 2.76 sampai dengan 3.00.`,
      orderIndex: 3,
    },
  });
  console.log('✓ Konten Pojok Maba berhasil dimuat');

  // 9. Konten Pojok Alumni
  await prisma.alumniContent.create({
    data: {
      title: 'Prosedur Verifikasi Ijazah untuk Instansi & Perusahaan',
      slug: 'prosedur-verifikasi-ijazah',
      category: 'VERIFIKASI',
      summary: 'Panduan resmi bagi instansi pemberi kerja yang memerlukan konfirmasi keabsahan ijazah lulusan UPY.',
      content: `Biro Administrasi Akademik melayani verifikasi keabsahan ijazah alumni UPY secara berkala:
1. Instansi mengirimkan surat resmi bertanda tangan pejabat HRD/Kepegawaian ke email **baak@upy.ac.id**.
2. Cantumkan nama lengkap alumni, NIM, Program Studi, tahun kelulusan, dan nomor seri ijazah/PIN.
3. Lampirkan scan fotokopi ijazah dan transkrip nilai yang jelas.
4. BAAK akan membalas dengan Surat Keterangan Verifikasi Resmi yang dicap dan ditandatangani Kepala BAAK.`,
      orderIndex: 1,
    },
  });

  await prisma.alumniContent.create({
    data: {
      title: 'Layanan Pengesahan (Legalisir) Ijazah & Transkrip',
      slug: 'panduan-legalisir-ijazah',
      category: 'LEGALISIR',
      summary: 'Ketentuan permohonan legalisir cap basah ijazah dan transkrip nilai bagi alumni.',
      content: `### Ketentuan Legalisir BAAK UPY:
- Alumni wajib menunjukkan dokumen **ASLI** (Ijazah dan Transkrip Nilai) kepada petugas loket.
- Fotokopi dokumen dibuat jelas tanpa ada bagian tulisan yang terpotong.
- Pembayaran biaya legalisir dilakukan di loket BAKU.
- Waktu proses pengesahan adalah 1 - 3 hari kerja tergantung ketersediaan pimpinan universitas.`,
      orderIndex: 2,
    },
  });

  await prisma.alumniContent.create({
    data: {
      title: 'Penerbitan Surat Keterangan Terkait Dokumen Lulusan',
      slug: 'surat-keterangan-kelulusan',
      category: 'PDDIKTI',
      summary: 'Informasi pengurusan surat keterangan bila ijazah hilang, rusak, atau perbedaan penulisan data.',
      content: `Apabila ijazah atau transkrip asli hilang, rusak, atau musnah, universitas **tidak menerbitkan ijazah baru**, melainkan menerbitkan **Surat Keterangan Pengganti Ijazah (SKPI)** yang berkekuatan hukum sama sesuai Permendikbudristek:
- Sertakan Surat Tanda Penerimaan Laporan Kehilangan (STPLK) dari kepolisian setempat.
- Sertakan Surat Pernyataan Tanggung Jawab Mutlak (SPTJM) bermaterai Rp 10.000.
- Sertakan fotokopi ijazah yang pernah dilegalisir (jika ada).`,
      orderIndex: 3,
    },
  });
  console.log('✓ Konten Pojok Alumni berhasil dimuat');

  // 10. Data Akreditasi Universitas & Program Studi UPY
  const accreditations = [
    { level: AccreditationLevel.UNIVERSITAS, faculty: 'UPY', studyProgram: 'Universitas PGRI Yogyakarta', degree: 'Institusi', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '425/SK/BAN-PT/Ak/PT/VIII/2023', validUntil: new Date('2028-08-15') },
    { level: AccreditationLevel.PRODI, faculty: 'FKIP', studyProgram: 'Pendidikan Bahasa dan Sastra Indonesia', degree: 'S1', grade: AccreditationGrade.UNGGUL, skNumber: '312/SK/LAMDIK/Ak/S/IV/2023', validUntil: new Date('2028-04-20') },
    { level: AccreditationLevel.PRODI, faculty: 'FKIP', studyProgram: 'Pendidikan Guru Sekolah Dasar (PGSD)', degree: 'S1', grade: AccreditationGrade.UNGGUL, skNumber: '782/SK/LAMDIK/Ak/S/VIII/2023', validUntil: new Date('2028-08-25') },
    { level: AccreditationLevel.PRODI, faculty: 'FKIP', studyProgram: 'Pendidikan Bahasa Inggris', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '115/SK/LAMDIK/Ak/S/II/2024', validUntil: new Date('2029-02-14') },
    { level: AccreditationLevel.PRODI, faculty: 'FKIP', studyProgram: 'Bimbingan dan Konseling', degree: 'S1', grade: AccreditationGrade.UNGGUL, skNumber: '421/SK/LAMDIK/Ak/S/V/2023', validUntil: new Date('2028-05-18') },
    { level: AccreditationLevel.PRODI, faculty: 'FKIP', studyProgram: 'Pendidikan Matematika', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '298/SK/LAMDIK/Ak/S/III/2024', validUntil: new Date('2029-03-12') },
    { level: AccreditationLevel.PRODI, faculty: 'FST', studyProgram: 'Informatika', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '054/SK/LAM-INFOKOM/Ak/S/III/2023', validUntil: new Date('2028-03-30') },
    { level: AccreditationLevel.PRODI, faculty: 'FST', studyProgram: 'Teknik Industri', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '143/SK/LAM-TEKNIK/Ak/S/VII/2023', validUntil: new Date('2028-07-21') },
    { level: AccreditationLevel.PRODI, faculty: 'FEB', studyProgram: 'Manajemen', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '512/SK/LAMEMBA/Ak/S/VI/2023', validUntil: new Date('2028-06-15') },
    { level: AccreditationLevel.PRODI, faculty: 'FEB', studyProgram: 'Akuntansi', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '419/SK/LAMEMBA/Ak/S/V/2023', validUntil: new Date('2028-05-30') },
    { level: AccreditationLevel.PRODI, faculty: 'FP', studyProgram: 'Agroteknologi', degree: 'S1', grade: AccreditationGrade.BAIK_SEKALI, skNumber: '211/SK/BAN-PT/Ak/S/IV/2023', validUntil: new Date('2028-04-10') },
  ];

  for (const acc of accreditations) {
    await prisma.accreditation.create({
      data: {
        level: acc.level,
        faculty: acc.faculty,
        studyProgram: acc.studyProgram,
        degree: acc.degree,
        grade: acc.grade,
        skNumber: acc.skNumber,
        validUntil: acc.validUntil,
        certificateUrl: '/documents/akreditasi/' + acc.studyProgram.toLowerCase().replace(/[^a-z0-9]/g, '-') + '.pdf',
      },
    });
  }
  console.log('✓ Data Akreditasi Institusi & Program Studi berhasil dimuat');

  // 11. Pengumuman & Berita BAAK
  const ann1 = await prisma.announcement.create({
    data: {
      title: 'Jadwal Pembayaran Registrasi & Pengisian KRS Semester Ganjil 2025/2026',
      slug: 'jadwal-registrasi-krs-ganjil-2025-2026',
      summary: 'Diberitahukan kepada seluruh mahasiswa aktif UPY mengenai batas waktu registrasi keuangan dan pengisian KRS online.',
      content: `Berdasarkan Kalender Akademik Universitas PGRI Yogyakarta Tahun Akademik 2025/2026, bersama ini kami sampaikan jadwal registrasi dan pengisian KRS Semester Ganjil 2025/2026:
1. Pembayaran SPP/UKT: 01 – 22 Agustus 2025 di bank mitra atau loket BAKU.
2. Pengisian KRS online melalui sistem akademik: 18 – 29 Agustus 2025.
3. Batas akhir persetujuan Dosen Pembimbing Akademik (DPA): 30 Agustus 2025.
4. Mahasiswa yang tidak mengisi KRS sampai batas waktu yang ditentukan dinyatakan non-aktif dan wajib mengajukan cuti akademik.`,
      isImportant: true,
      categoryId: catRegistrasi.id,
      publishedAt: new Date(),
    },
  });

  const ann2 = await prisma.announcement.create({
    data: {
      title: 'Pendaftaran Yudisium Sarjana & Magister Periode Wisuda Tahun 2026',
      slug: 'pendaftaran-yudisium-wisuda-2026',
      summary: 'Informasi alur pendaftaran yudisium, batas waktu penyerahan berkas kelulusan, dan verifikasi ijazah di BAAK.',
      content: `Diumumkan kepada calon wisudawan Universitas PGRI Yogyakarta bahwa pendaftaran Yudisium Periode Wisuda 2026 telah dibuka. Mahasiswa diwajibkan mengunduh Formulir Persyaratan Yudisium (FM-BAAK-01 untuk S1 dan FM-BAAK-02 untuk S2), mengurus surat bebas pustaka dan keuangan, serta menyerahkan naskah akhir ke perpustakaan.`,
      isImportant: true,
      categoryId: catWisuda.id,
      publishedAt: new Date(Date.now() - 86400000 * 3),
    },
  });

  const ann3 = await prisma.announcement.create({
    data: {
      title: 'Pelayanan Legalisir Ijazah & Verifikasi Dokumen Selama Libur Semester',
      slug: 'pelayanan-legalisir-libur-semester',
      summary: 'Ketentuan jam operasional loket BAAK selama masa libur perkuliahan mahasiswa.',
      content: `Pelayanan administrasi akademik, legalisir ijazah, dan permohonan surat keterangan tetap buka normal pada hari kerja Senin s.d. Jumat pukul 08.00 – 15.30 WIB bertempat di Loket BAAK Gedung A Lantai 1 Sayap Kanan.`,
      isImportant: false,
      categoryId: catAkademik.id,
      publishedAt: new Date(Date.now() - 86400000 * 7),
    },
  });

  await prisma.news.create({
    data: {
      title: 'Sosialisasi Tata Kelola Administrasi Akademik Berbasis Pangkalan Data Terpadu',
      slug: 'sosialisasi-tata-kelola-administrasi-akademik',
      summary: 'BAAK UPY menyelenggarakan koordinasi dan sosialisasi alur baru persetujuan KRS dan pelaporan data PDDIKTI.',
      content: `Dalam rangka meningkatkan mutu layanan prima bagi sivitas akademika, Biro Administrasi Akademik UPY menggelar workshop koordinasi bersama para pimpinan program studi dan perwakilan Dosen Pembimbing Akademik di Auditorium Gedung Pusat UPY. Agenda membahas integrasi sistem KRS digital dan percepatan penerbitan SKPI.`,
      authorId: admin.id,
      categoryId: catAkademik.id,
      publishedAt: new Date(Date.now() - 86400000 * 5),
    },
  });

  await prisma.news.create({
    data: {
      title: 'Penyelenggaraan Uji Kompetensi dan Penyelarasan Dokumen SKPI Lulusan',
      slug: 'penyelenggaraan-uji-kompetensi-skpi',
      summary: 'Universitas PGRI Yogyakarta memperkuat kompetensi lulusan melalui penerbitan Surat Keterangan Pendamping Ijazah berstandar BNSP.',
      content: `BAAK bersama Lembaga Sertifikasi Profesi (LSP) UPY memastikan seluruh lulusan periode wisuda mendatang dibekali dengan SKPI yang memuat capaian pembelajaran dan sertifikasi kompetensi keahlian yang diakui secara nasional.`,
      authorId: admin.id,
      categoryId: catWisuda.id,
      publishedAt: new Date(Date.now() - 86400000 * 12),
    },
  });
  console.log('✓ Pengumuman dan Berita BAAK berhasil dimuat');

  // 12. Dokumen Unduhan Utama
  const docs = [
    { title: 'Buku Pedoman Akademik Program Sarjana (S1)', slug: 'pedoman-akademik-s1', category: 'Pedoman', fileUrl: '/documents/pedoman/pedoman_akademik_s1_upy.pdf', fileSize: '4.2 MB' },
    { title: 'Buku Pedoman Akademik Program Magister (S2)', slug: 'pedoman-akademik-s2', category: 'Pedoman', fileUrl: '/documents/pedoman/pedoman_akademik_s2_upy.pdf', fileSize: '3.1 MB' },
    { title: 'Kalender Akademik UPY Tahun Akademik 2025/2026 Resmi', slug: 'kalender-akademik-2025-2026', category: 'Kalender Akademik', fileUrl: '/documents/kalender_akademik_upy_2025_2026.pdf', fileSize: '1.8 MB' },
    { title: 'Panduan Registrasi Mahasiswa Baru UPY', slug: 'panduan-registrasi-maba', category: 'Pedoman', fileUrl: '/documents/pedoman/panduan_registrasi_maba.pdf', fileSize: '2.5 MB' },
    { title: 'Sertifikat Akreditasi Institusi UPY (Baik Sekali)', slug: 'sertifikat-akreditasi-institusi-upy', category: 'Dokumen Akademik', fileUrl: '/documents/akreditasi/sertifikat_institusi_upy.pdf', fileSize: '1.2 MB' },
  ];

  for (const d of docs) {
    await prisma.document.create({
      data: {
        title: d.title,
        slug: d.slug,
        category: d.category,
        fileUrl: d.fileUrl,
        fileSize: d.fileSize,
        description: `Dokumen resmi ${d.title} terbitan Universitas PGRI Yogyakarta.`,
      },
    });
  }
  console.log('✓ Dokumen Unduhan Akademik berhasil dimuat');

  // 13. Pengaturan Situs (Site Settings)
  const settings = [
    { key: 'site_title', value: 'Biro Administrasi Akademik | Universitas PGRI Yogyakarta' },
    { key: 'office_location', value: 'Unit 1, Gedung A, Lantai 1, Sayap Kanan Kampus Pusat UPY' },
    { key: 'campus_address', value: 'Jl. PGRI I Sonosewu No. 117, Daerah Istimewa Yogyakarta 55182' },
    { key: 'phone', value: '(0274) 376808, 418077' },
    { key: 'email', value: 'baak@upy.ac.id' },
    { key: 'service_hours_weekday', value: 'Senin – Jumat: 08.00 – 16.00 WIB (Istirahat: 12.00 – 13.00 WIB)' },
    { key: 'service_hours_weekend', value: 'Sabtu, Minggu & Hari Libur Nasional: Tutup' },
    { key: 'baakbox_url', value: 'https://sites.google.com/view/baakbox/home?pli=1&authuser=0' },
    { key: 'upy_main_url', value: 'https://upy.ac.id/' },
    { key: 'synthesis_url', value: 'https://synthesis.upy.ac.id/' },
    { key: 'pddikti_url', value: 'https://pddikti.kemdikbud.go.id/' },
  ];

  for (const s of settings) {
    await prisma.siteSetting.create({
      data: {
        key: s.key,
        value: s.value,
        description: `Pengaturan sistem: ${s.key}`,
      },
    });
  }
  console.log('✓ Pengaturan Profil Situs berhasil disimpan');

  console.log('--- SEEDING SELESAI DENGAN SUKSES! ---');
}

main()
  .catch((e) => {
    console.error('Error saat seeding data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
