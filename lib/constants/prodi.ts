/**
 * Mapping Kode Program Studi Universitas PGRI Yogyakarta (UPY)
 *
 * Struktur NPM UPY memiliki 2 format utama yang berlaku:
 * 1. Format 9-Digit (Format Kartu Mahasiswa / SIAKAD Ringkas):
 *    - Digit 1-2: Tahun Angkatan (misal: 21 -> 2021, 23 -> 2023)
 *    - Digit 3-4: Kode Program Studi (misal: 11 -> INFORMATIKA, 21 -> AGROTEKNOLOGI)
 *    - Digit 5  : Jenjang (1 = S1, 2 = S2, 3 = D4, 4 = Profesi/Magister)
 *    - Digit 6-9: Nomor Urut Mahasiswa
 *
 * 2. Format 11-Digit (Format Dokumen Resmi / Ijazah / Presensi SIAKAD):
 *    - Digit 1-2 : Tahun Angkatan (misal: 22 -> 2022, 23 -> 2023)
 *    - Digit 3-4 : Kode Fakultas / Institusi (11 = FST, 12 = FP, 13 = FBH, 14/15 = FKIP, 16 = FIKS/FST)
 *    - Digit 5-6 : Kode Program Studi (misal: 21 -> AGRO, 23 -> THP, 66 -> FARMASI, 61 -> GIZI, 35 -> MM)
 *    - Digit 7-11: Jenjang & Nomor Urut Mahasiswa
 */

export interface ProdiInfo {
  code: string;
  name: string;
  faculty: string;
  degree?: string;
  shortName?: string;
}

export const PRODI_MAP: Record<string, ProdiInfo> = {
  // ==========================================
  // 1. FAKULTAS PERTANIAN (FP)
  // ==========================================
  '21': {
    code: '21',
    name: 'AGROTEKNOLOGI',
    shortName: 'AGRO',
    faculty: 'Fakultas Pertanian (FP)',
    degree: 'S1',
  },
  '23': {
    code: '23',
    name: 'TEKNOLOGI HASIL PERTANIAN',
    shortName: 'THP',
    faculty: 'Fakultas Pertanian (FP)',
    degree: 'S1',
  },

  // ==========================================
  // 2. FAKULTAS SAINS DAN TEKNOLOGI (FST)
  // ==========================================
  '11': {
    code: '11',
    name: 'INFORMATIKA',
    shortName: 'INFOR',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '12': {
    code: '12',
    name: 'TEKNIK INDUSTRI',
    shortName: 'INDUSTRI',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '13': {
    code: '13',
    name: 'TEKNOLOGI REKAYASA ELEKTRO-MEDIS',
    shortName: 'TREM',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'D4 / Sarjana Terapan',
  },
  '14': {
    code: '14',
    name: 'ARSITEKTUR',
    shortName: 'ARSITEKTUR',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '15': {
    code: '15',
    name: 'TEKNIK BIOMEDIS',
    shortName: 'BIOMEDIS',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '16': {
    code: '16',
    name: 'ILMU KEOLAHRAGAAN',
    shortName: 'IKOR',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '17': {
    code: '17',
    name: 'SISTEM INFORMASI',
    shortName: 'SI',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '61': {
    code: '61',
    name: 'GIZI',
    shortName: 'GIZI',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },
  '66': {
    code: '66',
    name: 'FARMASI',
    shortName: 'FARMASI',
    faculty: 'Fakultas Sains dan Teknologi (FST)',
    degree: 'S1',
  },

  // ==========================================
  // 3. FAKULTAS BISNIS DAN HUKUM (FBH)
  // ==========================================
  '31': {
    code: '31',
    name: 'AKUNTANSI',
    shortName: 'AKUNTANSI',
    faculty: 'Fakultas Bisnis dan Hukum (FBH)',
    degree: 'S1',
  },
  '32': {
    code: '32',
    name: 'MANAJEMEN',
    shortName: 'MANAJEMEN',
    faculty: 'Fakultas Bisnis dan Hukum (FBH)',
    degree: 'S1',
  },
  '33': {
    code: '33',
    name: 'BISNIS DIGITAL',
    shortName: 'BISDIG',
    faculty: 'Fakultas Bisnis dan Hukum (FBH)',
    degree: 'S1',
  },
  '34': {
    code: '34',
    name: 'HUKUM BISNIS',
    shortName: 'HUKUM BISNIS',
    faculty: 'Fakultas Bisnis dan Hukum (FBH)',
    degree: 'S1',
  },
  '35': {
    code: '35',
    name: 'MAGISTER MANAJEMEN',
    shortName: 'M MANAJEMEN',
    faculty: 'Fakultas Bisnis dan Hukum (FBH)',
    degree: 'S2',
  },

  // ==========================================
  // 4. FAKULTAS KEGURUAN DAN ILMU PENDIDIKAN (FKIP)
  // ==========================================
  '40': {
    code: '40',
    name: 'PENDIDIKAN VOKASIONAL TEKNOLOGI OTOMOTIF',
    shortName: 'PVTO',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '41': {
    code: '41',
    name: 'PENDIDIKAN MATEMATIKA',
    shortName: 'MATIKA',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '42': {
    code: '42',
    name: 'BIMBINGAN DAN KONSELING',
    shortName: 'BK',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '43': {
    code: '43',
    name: 'PENDIDIKAN PANCASILA DAN KEWARGANEGARAAN',
    shortName: 'PPKn',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '44': {
    code: '44',
    name: 'PENDIDIKAN SEJARAH',
    shortName: 'SEJARAH',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '45': {
    code: '45',
    name: 'PENDIDIKAN LUAR BIASA',
    shortName: 'PLB',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '46': {
    code: '46',
    name: 'PENDIDIKAN GURU SEKOLAH DASAR',
    shortName: 'PGSD',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '47': {
    code: '47',
    name: 'PENDIDIKAN BAHASA INGGRIS',
    shortName: 'PBI',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '48': {
    code: '48',
    name: 'PENDIDIKAN BAHASA DAN SASTRA INDONESIA',
    shortName: 'PBSI',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '49': {
    code: '49',
    name: 'PENDIDIKAN GURU PENDIDIKAN ANAK USIA DINI',
    shortName: 'PGPAUD',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S1',
  },
  '51': {
    code: '51',
    name: 'MAGISTER PENDIDIKAN IPS',
    shortName: 'IPS',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S2',
  },
  '52': {
    code: '52',
    name: 'MAGISTER PENDIDIKAN DASAR',
    shortName: 'DASAR(DIKDAS)',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'S2',
  },
  '86': {
    code: '86',
    name: 'PENDIDIKAN PROFESI GURU (PPG)',
    shortName: 'PPG',
    faculty: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    degree: 'Profesi',
  },
};

export interface DetectedProdi {
  code: string;
  name: string;
  faculty: string;
  degree?: string;
  shortName?: string;
  angkatan?: number;
}

/**
 * Mendeteksi program studi dan angkatan dari NPM mahasiswa UPY.
 * Mendukung format:
 * - 9-digit  : YY PP J SSSS (misal: 231110088 -> Informatika, 222110001 -> Agroteknologi)
 * - 11-digit : YY FF PP SSSSS (misal: 22122100012 -> Agroteknologi, 22166600001 -> Farmasi, 25133540001 -> MM)
 * - 10-digit : YYYY PP SSSS (misal: 2023110088 -> Informatika)
 * - Live input saat pengetikan form (>= 4 karakter)
 */
export function getProdiFromNpm(npm: string | null | undefined): DetectedProdi | null {
  if (!npm) return null;

  // Bersihkan karakter non-digit
  const cleanNpm = npm.replace(/\D/g, '');

  if (cleanNpm.length < 4) {
    return null;
  }

  // A. Format NPM 10-digit diawali tahun 4 digit (misal: 20231110088)
  if (cleanNpm.length >= 10 && (cleanNpm.startsWith('20') || cleanNpm.startsWith('19'))) {
    const fullYear = parseInt(cleanNpm.substring(0, 4), 10);
    const code = cleanNpm.substring(4, 6);
    const matched = PRODI_MAP[code];
    if (matched) {
      return {
        code: matched.code,
        name: matched.name,
        faculty: matched.faculty,
        degree: matched.degree,
        shortName: matched.shortName,
        angkatan: fullYear,
      };
    }
  }

  // Hitung angkatan dari 2 digit pertama
  const rawAngkatan = parseInt(cleanNpm.substring(0, 2), 10);
  const angkatan = !isNaN(rawAngkatan)
    ? rawAngkatan >= 50
      ? 1900 + rawAngkatan
      : 2000 + rawAngkatan
    : undefined;

  // B. Format 11-digit UPY (YY FF PP SSSSS)
  // Contoh: 22122100012 (22 = 2022, 12 = FP, 21 = Agro, 00012 = Urut)
  // Contoh: 22166600001 (22 = 2022, 16 = FIKS/FST, 66 = Farmasi)
  // Contoh: 25133540001 (25 = 2025, 13 = FBH, 35 = MM)
  if (cleanNpm.length === 11) {
    const code11 = cleanNpm.substring(4, 6);
    if (PRODI_MAP[code11]) {
      const matched = PRODI_MAP[code11];
      return {
        code: matched.code,
        name: matched.name,
        faculty: matched.faculty,
        degree: matched.degree,
        shortName: matched.shortName,
        angkatan,
      };
    }

    // Fallback jika format 11 digit menggunakan prodi di digit 3-4
    const codeFallback = cleanNpm.substring(2, 4);
    if (PRODI_MAP[codeFallback]) {
      const matched = PRODI_MAP[codeFallback];
      return {
        code: matched.code,
        name: matched.name,
        faculty: matched.faculty,
        degree: matched.degree,
        shortName: matched.shortName,
        angkatan,
      };
    }
  }

  // C. Jika panjang >= 6 dan karakter 4-6 cocok dengan kode prodi
  // Ini penting saat user mengetik format 11 digit secara langsung di form (misal: 221221...)
  if (cleanNpm.length >= 6) {
    const codeAtPos4 = cleanNpm.substring(4, 6);
    if (PRODI_MAP[codeAtPos4]) {
      const matched = PRODI_MAP[codeAtPos4];
      return {
        code: matched.code,
        name: matched.name,
        faculty: matched.faculty,
        degree: matched.degree,
        shortName: matched.shortName,
        angkatan,
      };
    }
  }

  // D. Format Standar UPY 9-digit (YY PP J SSSS) atau live input 4-5 digit
  // Digit 3-4: Kode Prodi (index 2 sampai 4)
  const prodiCode = cleanNpm.substring(2, 4);
  const matched = PRODI_MAP[prodiCode];
  if (matched) {
    return {
      code: matched.code,
      name: matched.name,
      faculty: matched.faculty,
      degree: matched.degree,
      shortName: matched.shortName,
      angkatan,
    };
  }

  return null;
}

/**
 * Mendapatkan nama prodi yang aman, mengecek dari studyProgram tersimpan
 * atau fallback mendeteksi otomatis dari NPM.
 */
export function resolveProdiName(npm?: string | null, savedProdi?: string | null): string {
  if (savedProdi && savedProdi.trim() !== '' && savedProdi.trim() !== '-') {
    return savedProdi.trim();
  }
  const detected = getProdiFromNpm(npm);
  return detected ? detected.name : '-';
}

/**
 * Mendapatkan detail lengkap prodi (nama, fakultas, jenjang, angkatan)
 */
export function resolveProdiDetails(npm?: string | null, savedProdi?: string | null): {
  name: string;
  faculty?: string;
  degree?: string;
  shortName?: string;
  angkatan?: number;
  code?: string;
} {
  const detected = getProdiFromNpm(npm);
  if (detected) {
    return detected;
  }
  if (savedProdi && savedProdi.trim() !== '' && savedProdi.trim() !== '-') {
    return { name: savedProdi.trim() };
  }
  return { name: '-' };
}

/**
 * Daftar seluruh Program Studi resmi UPY untuk dropdown & filter,
 * diurutkan berdasarkan fakultas dan nama prodi.
 */
export const ALL_PRODI_LIST = Object.values(PRODI_MAP);
