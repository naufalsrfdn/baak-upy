import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
});

export const announcementSchema = z.object({
  title: z.string().min(3, 'Judul minimal 3 karakter'),
  summary: z.string().min(5, 'Ringkasan minimal 5 karakter'),
  content: z.string().min(10, 'Isi pengumuman minimal 10 karakter'),
  attachmentUrl: z.string().optional().nullable(),
  attachmentName: z.string().optional().nullable(),
  attachments: z
    .array(
      z.object({
        name: z.string().optional().default(''),
        url: z.string().min(1, 'URL lampiran wajib diisi'),
      })
    )
    .optional(),
  isImportant: z.boolean().default(false),
  categoryId: z.string().optional().nullable(),
});

export const newsSchema = z.object({
  title: z.string().min(3, 'Judul berita minimal 3 karakter'),
  summary: z.string().min(5, 'Ringkasan minimal 5 karakter'),
  content: z.string().min(10, 'Konten berita minimal 10 karakter'),
  coverImage: z.string().optional(),
  categoryId: z.string().optional(),
});

export const serviceSchema = z.object({
  title: z.string().min(3, 'Nama layanan minimal 3 karakter'),
  category: z.string().min(2, 'Kategori harus dipilih'),
  targetGroup: z.enum(['MAHASISWA', 'ALUMNI', 'DOSEN', 'UMUM']),
  summary: z.string().min(5, 'Ringkasan minimal 5 karakter'),
  description: z.string().min(10, 'Deskripsi lengkap minimal 10 karakter'),
  processingTime: z.string().optional(),
  cost: z.string().optional(),
  externalFormUrl: z.string().optional().nullable(),
  requirements: z
    .array(
      z.object({
        title: z.string().min(1, 'Judul syarat wajib diisi'),
        description: z.string().optional().nullable(),
      })
    )
    .optional(),
  procedures: z
    .array(
      z.object({
        title: z.string().min(1, 'Judul tahapan wajib diisi'),
        description: z.string().optional().nullable(),
      })
    )
    .optional(),
  formIds: z.array(z.string()).optional(),
});

export const formSchema = z.object({
  code: z.string().optional(),
  title: z.string().min(1, 'Judul formulir wajib diisi'),
  description: z.string().min(1, 'Deskripsi formulir wajib diisi'),
  targetAudience: z.enum(['MAHASISWA', 'ALUMNI', 'DOSEN', 'UMUM']),
  fileUrl: z.string().optional(),
  externalUrl: z.string().optional(),
  instructions: z.string().optional(),
  serviceId: z.string().optional(),
});

export const faqSchema = z.object({
  question: z.string().min(3, 'Pertanyaan minimal 3 karakter'),
  answer: z.string().min(3, 'Jawaban minimal 3 karakter'),
  category: z.string().min(1, 'Kategori harus diisi'),
  orderIndex: z.coerce.number().optional(),
});

export const calendarSchema = z.object({
  academicYear: z.string().min(2, 'Tahun akademik harus diisi'),
  semester: z.enum(['GANJIL', 'GENAP', 'ANTARA']),
  eventName: z.string().min(1, 'Nama kegiatan wajib diisi'),
  startDate: z.string().min(1, 'Tanggal mulai harus diisi'),
  endDate: z.string().optional(),
  description: z.string().optional(),
  isHighlighted: z.boolean().default(false),
});

export const guestVisitSchema = z.object({
  nim: z.string().optional().default('-'),
  name: z.string().min(1, 'Nama wajib diisi').max(100, 'Nama terlalu panjang'),
  phone: z.string().optional().default(''),
  purpose: z.string().min(1, 'Saran atau masukan layanan wajib diisi'),
  rating: z.coerce.number().min(1, 'Rating minimal 1 bintang').max(5, 'Rating maksimal 5 bintang').default(5),
  studyProgram: z.string().optional().default('-'),
  faculty: z.string().optional().default(''),
  notes: z.string().optional().default(''),
  counter: z.string().optional().default('Loket BAAK'),
  servedBy: z.string().optional().default(''),
  status: z.enum(['MENUNGGU', 'SEDANG_DILAYANI', 'SELESAI', 'DIBATALKAN']).optional().default('SELESAI'),
});

export const guestVisitStatusSchema = z.object({
  status: z.enum(['MENUNGGU', 'SEDANG_DILAYANI', 'SELESAI', 'DIBATALKAN']).optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  name: z.string().min(1, 'Nama wajib diisi').optional(),
  purpose: z.string().min(1, 'Saran atau masukan layanan wajib diisi').optional(),
  counter: z.string().optional(),
  servedBy: z.string().optional(),
  notes: z.string().optional(),
});

export const documentSchema = z.object({
  title: z.string().min(1, 'Judul dokumen wajib diisi'),
  category: z.string().min(1, 'Kategori dokumen wajib diisi'),
  description: z.string().optional(),
  fileUrl: z.string().min(1, 'Tautan atau berkas unduhan dokumen wajib diisi'),
  fileName: z.string().optional(),
  fileSize: z.string().optional(),
  isPublished: z.boolean().default(true),
});

export const accreditationSchema = z.object({
  level: z.enum(['UNIVERSITAS', 'PRODI']),
  faculty: z.string().optional(),
  studyProgram: z.string().min(1, 'Nama prodi atau institusi wajib diisi'),
  degree: z.string().optional(),
  grade: z.enum(['UNGGUL', 'A', 'BAIK_SEKALI', 'B', 'BAIK']),
  skNumber: z.string().min(1, 'Nomor SK akreditasi wajib diisi'),
  validUntil: z.string().min(1, 'Masa berlaku wajib diisi'),
  certificateUrl: z.string().optional(),
  isPublished: z.boolean().default(true),
});

export const mabaAlumniContentSchema = z.object({
  title: z.string().min(3, 'Judul panduan minimal 3 karakter'),
  category: z.string().min(1, 'Kategori wajib dipilih'),
  summary: z.string().min(5, 'Ringkasan minimal 5 karakter'),
  content: z.string().min(10, 'Isi panduan minimal 10 karakter'),
  orderIndex: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

