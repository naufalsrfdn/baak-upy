# Website BAAK Universitas PGRI Yogyakarta (UPY)

Website modern Biro Administrasi Akademik (BAAK) Universitas PGRI Yogyakarta yang dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Prisma ORM**, dan **MySQL**.

Sistem ini memodernisasi arsip lama **BAAK Box (Google Sites)** menjadi aplikasi web akademik mandiri terpadu, dilengkapi katalog 19 formulir resmi, buku tamu mahasiswa dengan rating layanan, poster kalender akademik interaktif, pojok maba & alumni, serta panel admin CMS.

---

## 🌟 Fitur Utama Sistem

1. **Buku Tamu Mahasiswa (Sederhana & Terpadu)**:
   - Pencatatan kehadiran kunjungan mahasiswa ke **Loket 1 Layanan BAAK**.
   - Input ringkas dan ramah mahasiswa: **Nama Lengkap**, **NPM**, **Program Studi**, **Keperluan Bertamu**, dan **Rating Kepuasan Layanan BAAK (⭐ 1 – 5 Bintang)**.
   - Dilengkapi tabel riwayat kunjungan publik dengan filter tanggal, pencarian, dan rata-rata rating kepuasan.
2. **Kalender Akademik Resmi Berbasis Gambar**:
   - Menampilkan poster gambar resmi Kalender Akademik UPY (Tahun Penuh, Semester Ganjil, dan Semester Genap) beresolusi tinggi.
   - Dilengkapi kontrol interaktif: **Zoom In / Zoom Out**, **Layar Penuh (Fullscreen Modal)**, tombol **Unduh Gambar Kalender**, serta tombol **Unduh PDF Resmi**.
   - Admin dapat mengganti berkas gambar kalender langsung melalui panel admin tanpa perlu menginput jadwal tanggal per kegiatan satu per satu.
3. **Katalog 19 Formulir Resmi BAAK Box**:
   - Seluruh 19 formulir dari BAAK Box (FM-BAAK-01 s.d. FM-BAAK-19) terindeks rapi dengan kode dokumen, sasaran pengguna (Mahasiswa/Alumni/Dosen/Umum), deskripsi, dan tombol unduh file.
4. **Pojok Mahasiswa Baru (Pojok Maba)**:
   - Panduan pengisian KRS mandiri, glosarium kamus istilah akademik kampus (SKS, KRS, KHS, IPK, DPA, dll.), dan panduan predikat kelulusan Cumlaude.
5. **Pojok Alumni**:
   - Panduan resmi verifikasi ijazah bagi instansi/perusahaan, alur legalisir ijazah dan transkrip nilai, pengurusan dokumen pengganti, serta integrasi PDDIKTI.
6. **Status & Sertifikat Akreditasi**:
   - Akreditasi Institusi UPY (*Baik Sekali* oleh BAN-PT) dan tabel akreditasi program studi di FKIP, FST, FEB, dan FP.
7. **Pencarian Terpadu (Universal Search)**:
   - Fitur pencarian cepat untuk menemukan layanan akademik, formulir, pengumuman, berita, dan FAQ.
8. **CMS / Panel Kontrol Admin Terlindungi**:
   - Sistem login admin terlindungi via session HTTP-only cookie JWT (`/admin/login`).
   - Tautan menu admin **100% tersembunyi** dari antarmuka pengguna biasa demi keamanan dan kenyamanan publik.
9. **Tautan Transisi BAAK Box Lama**:
   - Akses permanen ke arsip Google Sites BAAK Box lama tetap tersedia untuk keperluan dokumen historis.

---

## 🛠️ Tumpukan Teknologi (Tech Stack)

| Komponen | Teknologi |
|---|---|
| **Framework** | Next.js 16 (App Router, Server Components & Route Handlers) |
| **Bahasa** | TypeScript |
| **Frontend UI** | React 19, Tailwind CSS v4 |
| **Ikonografi** | Lucide React |
| **Database** | MySQL / MariaDB |
| **ORM** | Prisma ORM v6.4.1 (dengan dukungan Linux cPanel `binaryTargets`) |
| **Validasi Input** | Zod |
| **Otentikasi Admin** | Session-based HTTP-only cookies (`jose` JWT) + `bcryptjs` |
| **Server Startup** | `server.js` (Phusion Passenger / Node.js Selector cPanel Ready) |

---

## 📂 Struktur Direktori Proyek

```
c:/X-NFL/WEB
├── app/
│   ├── layout.tsx                     # Layout utama, Header, Footer publik, JSON-LD schema
│   ├── page.tsx                       # Halaman Beranda (Hero, Akses Cepat, Pengumuman, Kalender, Maba, Alumni)
│   ├── robots.ts                      # Konfigurasi robots.txt dinamis
│   ├── sitemap.ts                     # Sitemap XML dinamis
│   ├── profil/page.tsx                # Profil, Visi-Misi, Tupoksi, Struktur Organisasi
│   ├── daftar-tamu/page.tsx           # Buku Tamu Mahasiswa (Form & Riwayat Kunjungan)
│   ├── layanan/                       # Katalog Layanan & 19 Formulir Resmi
│   ├── informasi/
│   │   ├── pengumuman/                # Arsip pengumuman resmi
│   │   ├── berita/                    # Warta kegiatan BAAK
│   │   ├── kalender-akademik/         # Viewer Gambar Poster Kalender Akademik UPY
│   │   └── pedoman-akademik/          # Berkas buku pedoman S1 dan S2
│   ├── maba/page.tsx                  # Pojok Mahasiswa Baru
│   ├── alumni/page.tsx                # Pojok Alumni UPY
│   ├── akreditasi/page.tsx            # Data Akreditasi Institusi & Prodi
│   ├── download/page.tsx              # Pusat Unduhan Berkas
│   ├── faq/page.tsx                   # Tanya Jawab (FAQ)
│   ├── kontak/page.tsx                # Lokasi BAAK Gedung A, Jam Buka, Kontak
│   ├── search/page.tsx                # Pencarian Terpadu
│   ├── api/
│   │   ├── daftar-tamu/route.ts       # API Buku Tamu (Rating 1-5, Loket 1)
│   │   ├── auth/                      # API Login & Logout Admin
│   │   └── admin/                     # API CRUD Admin (announcements, news, services, dll.)
│   └── admin/                         # Panel Administrator BAAK (10 sub-rute)
│       ├── login/page.tsx             # Halaman Login Admin BAAK
│       ├── dashboard/page.tsx         # Ringkasan Statistik
│       ├── daftar-tamu/page.tsx       # Manajemen Buku Tamu
│       ├── calendar/page.tsx          # Pengelolaan Gambar Kalender Akademik
│       ├── announcements/             # Manajemen Pengumuman
│       ├── news/                      # Manajemen Berita
│       ├── services/                  # Manajemen Layanan
│       ├── forms/                     # Manajemen 19 Formulir Resmi
│       ├── faq/                       # Manajemen FAQ
│       └── settings/                  # Pengaturan Situs
├── components/
│   ├── layout/
│   │   ├── Header.tsx                 # Navigasi Publik BAAK (di-hide di /admin)
│   │   ├── Footer.tsx                 # Footer Publik Resmi (Bersih dari menu admin)
│   │   └── AdminNav.tsx               # Navigasi Khusus Panel Admin
│   ├── guests/
│   │   └── GuestBookClient.tsx        # Komponen Interaktif Buku Tamu (5 Field + Rate)
│   ├── content/
│   │   ├── CalendarImageViewer.tsx     # Penampil Gambar Kalender (Zoom, Fullscreen, Download)
│   │   └── FaqAccordionList.tsx        # Komponen Accordion FAQ Publik
│   ├── admin/
│   │   ├── AdminGuestBookClient.tsx    # Panel Kelola Buku Tamu Admin
│   │   └── AdminCalendarImageClient.tsx # Panel Ganti Poster Kalender Admin
│   └── forms/                         # 7 CMS Manager Client Components
│       ├── AnnouncementManagerClient.tsx  # CRUD Pengumuman
│       ├── CalendarManagerClient.tsx      # CRUD Kalender Akademik
│       ├── FaqManagerClient.tsx           # CRUD FAQ
│       ├── FormManagerClient.tsx          # CRUD 19 Formulir Resmi
│       ├── NewsManagerClient.tsx          # CRUD Berita
│       ├── ServiceManagerClient.tsx       # CRUD Layanan + Syarat + Prosedur
│       └── SettingsManagerClient.tsx      # Editor Pengaturan Situs
├── lib/
│   ├── auth/session.ts                # Enkripsi & verifikasi JWT HS256 via jose
│   ├── constants/prodi.ts             # Parser NPM UPY 9 & 11 digit + daftar prodi
│   ├── db/prisma.ts                   # Prisma Client singleton
│   ├── types/guest.ts                 # TypeScript type definitions GuestVisit
│   ├── validation/schemas.ts          # Skema Zod untuk form & api
│   └── utils.ts                       # cn(), formatDateIndo(), formatShortDate(), formatTime(), formatDateTimeIndo()
├── prisma/
│   ├── schema.prisma                  # Skema database MySQL (15 model, 6 enum) + Linux binaryTargets
│   ├── seed.ts                        # Script seeding data otentik BAAK
│   └── seed-guests.ts                 # Script seeding data tamu terpisah
├── scripts/
│   └── clean-db.ts                    # Script pembersihan/reset seluruh tabel database
├── public/
│   ├── images/                        # Gambar kampus, logo, kalender
│   │   └── kalender/                  # Berkas gambar poster resmi kalender akademik
│   └── documents/                     # Berkas formulir PDF
│       └── uploads/                   # Berkas terunggah via admin panel (maks 25MB)
├── server.js                          # Entry point untuk cPanel Setup Node.js App
└── .env                               # Kredensial database & kunci sesi
```

---

## 💻 Panduan Menjalankan di Komputer Lokal (Local Development)

### 1. Prasyarat Sistem
- **Node.js**: Versi LTS v20.x atau lebih baru
- **MySQL Database**: Berjalan di `localhost:3306` (contoh: via XAMPP / MariaDB)

### 2. Konfigurasi Environment Variables
Pastikan file `.env` sudah sesuai dengan pengaturan lokal Anda:
```env
# Koneksi Database MySQL
DATABASE_URL="mysql://root:@localhost:3306/baak_upy"

# Kunci Rahasia Sesi Otentikasi
SESSION_SECRET="baak-upy-super-secret-key-change-in-production"

# URL Aplikasi
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Instalasi Dependensi & Sinkronisasi Database
Buka terminal (Command Prompt atau PowerShell) dan jalankan:
```bash
# 1. Pasang paket dependensi
npm install

# 2. Buat tabel di MySQL
npx.cmd prisma db push

# 3. Muat data awal otentik (19 formulir, layanan, kalender, FAQ, admin)
npx.cmd tsx prisma/seed.ts
```

### 4. Menjalankan Server Pengembangan
```bash
npm run dev

# Jika menggunakan Windows PowerShell dan skrip diblokir:
npm.cmd run dev
```
Buka browser: `http://localhost:3000`

---

## 🗄️ Panduan Mengganti Database

Aplikasi ini menggunakan **Prisma ORM**. Jika Anda ingin mengganti database, terdapat 2 skenario tergantung kebutuhan Anda:

### 1. Mengganti Nama Database, Host, Port, User, atau Password (Tetap MySQL / MariaDB)

Jika Anda hanya ingin menghubungkan ke database MySQL baru, database remote, atau database hosting:

1. **Buka file `.env`** di root proyek.
2. **Ubah variabel `DATABASE_URL`**:
   ```env
   # Format:
   # DATABASE_URL="mysql://<USER>:<PASSWORD>@<HOST>:<PORT>/<DATABASE_NAME>"

   # Contoh Lokal (XAMPP default tanpa password):
   DATABASE_URL="mysql://root:@localhost:3306/nama_database_baru"

   # Contoh cPanel / Server Produksi:
   DATABASE_URL="mysql://cpaneluser_admin:PasswordKuat123@localhost:3306/cpaneluser_baakdb"
   ```
3. **Sinkronkan skema ke database baru**:
   Jalankan perintah berikut di terminal:
   ```bash
   # Buat struktur tabel otomatis di database baru
   npx prisma db push

   # (Opsional) Muat data awal (19 formulir, layanan, akun admin, dll.)
   npx tsx prisma/seed.ts
   ```

---

### 2. Mengganti Jenis / Engine Database (Contoh: MySQL ke PostgreSQL atau SQLite)

Jika Anda ingin beralih ke engine database lain:

1. **Ubah provider di `prisma/schema.prisma`**:
   Buka file `prisma/schema.prisma` dan sesuaikan blok `datasource db`:
   ```prisma
   datasource db {
     provider = "postgresql" // Pilihan: "mysql", "postgresql", "sqlite", "sqlserver", "cockroachdb"
     url      = env("DATABASE_URL")
   }
   ```
   > ⚠️ **Catatan penting saat mengganti engine:**
   > - **PostgreSQL**: Ubah atribut `@db.LongText` pada `schema.prisma` menjadi `@db.Text` atau hapus atributnya (cukup `String`).
   > - **SQLite**: SQLite di Prisma tidak mendukung fitur `enum` native (seperti `enum Role`, `enum TargetGroup`). Jika ingin SQLite, enum perlu diganti menjadi `String`.

2. **Sesuaikan koneksi di `.env`**:
   - **PostgreSQL**:
     ```env
     DATABASE_URL="postgresql://user:password@localhost:5432/nama_database?schema=public"
     ```
   - **SQLite**:
     ```env
     DATABASE_URL="file:./dev.db"
     ```

3. **Generate ulang Prisma Client dan push tabel**:
   ```bash
   # Generate Prisma Client baru sesuai engine
   npx prisma generate

   # Push skema tabel ke database baru
   npx prisma db push

   # Jalankan seeding data awal
   npx tsx prisma/seed.ts
   ```

---

## 🔐 Kredensial Administrator BAAK

- **URL Login Admin**: `http://localhost:3000/admin/login` (atau `https://domainanda.com/admin/login`)
- **Email**: `baak@upy.ac.id`
- **Kata Sandi**: `UPYartapage`
- **Role**: `SUPERADMIN`

> ⚠️ **Penting**: Demi keamanan produksi, segera ubah kata sandi admin dan perbarui nilai `SESSION_SECRET` di file `.env`.

---

## 🚀 Panduan Lengkap Deploy ke cPanel (Setup Node.js App)

Berikut adalah panduan langkah demi langkah untuk melakukan deploy website BAAK UPY ke hosting cPanel yang mendukung fitur **"Setup Node.js App"** (CloudLinux / Phusion Passenger).

---

### Langkah 1: Persiapan Berkas Proyek (Kompresi ZIP lewat Terminal)

Untuk membuat arsip ZIP secara instan tanpa menyertakan `node_modules`, `.next`, atau `.git`, jalankan salah satu perintah berikut di terminal komputer Anda:

#### Cara 1: Menggunakan Perintah Cepat NPM (Paling Mudah)
Jalankan di terminal proyek Anda:
```bash
npm.cmd run zip
# atau jika di Command Prompt / Git Bash:
npm run zip
```
> Perintah ini otomatis mengompresi seluruh kode proyek yang dibutuhkan dan menghasilkan file **`baak-deploy.zip`** (ukuran hanya sekitar ~1 MB) di folder proyek Anda.

#### Cara 2: Menggunakan `tar` Bawaan Windows (CMD / PowerShell)
Windows 10/11 sudah memiliki perintah `tar` bawaan. Jalankan:
```powershell
tar -a -c -f baak-deploy.zip --exclude="node_modules" --exclude=".next" --exclude=".git" --exclude="baak-deploy.zip" * .env
```

**Ringkasan berkas dalam `baak-deploy.zip`:**
- ✅ **Termasuk**: `app/`, `components/`, `lib/`, `prisma/`, `public/`, `scripts/`, `server.js`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `.env`
- ❌ **Otomatis Dikecualikan**: `node_modules/`, `.next/`, `.git/` (dependensi akan dipasang langsung di Linux cPanel).

---

### Langkah 2: Buat Database MySQL di cPanel

1. Masuk ke dashboard **cPanel** hosting Anda.
2. Cari dan buka menu **MySQL Database Wizard** (atau **Basis Data MySQL**).
3. **Langkah 1**: Buat nama database baru, misalnya: `namacpanel_baak`  
   *(Nama lengkap database akan menjadi: `namacpanel_baak`)*.
4. **Langkah 2**: Buat pengguna database baru, misalnya: `namacpanel_adminbaak`, dan buat kata sandi yang aman.
5. **Langkah 3**: Pada bagian *Manage User Privileges*, centang **ALL PRIVILEGES** (Semua Hak Akses), lalu klik **Make Changes**.
6. Simpan informasi koneksi database Anda:
   - **Host**: `localhost` (atau `127.0.0.1:3306`)
   - **Database Name**: `namacpanel_baak`
   - **Username**: `namacpanel_adminbaak`
   - **Password**: *(kata sandi yang Anda buat)*

---

### Langkah 3: Unggah dan Ekstrak Berkas di cPanel

1. Di cPanel, buka **File Manager** (Pengelola Berkas).
2. Buat folder baru di luar `public_html`, misalnya: `/home/username/baak-web`  
   *(Rekomendasi keamanan: letakkan aplikasi Node.js di luar public_html)*.
3. Unggah file ZIP proyek Anda ke dalam folder tersebut.
4. Klik kanan file ZIP, lalu pilih **Extract** (Ekstrak).
5. Pastikan berkas `.env` ada di dalam folder tersebut. Jika belum ada, buat file `.env` baru dan isi konfigurasinya:
   ```env
   # Ganti dengan kredensial database cPanel Anda
   DATABASE_URL="mysql://namacpanel_adminbaak:PasswordDatabaseAnda@localhost:3306/namacpanel_baak"

   # Kunci keamanan sesi (acak minimal 32 karakter)
   SESSION_SECRET="kunci-keamanan-baak-upy-super-rahasia-2026-production"

   # URL domain website Anda
   NEXT_PUBLIC_APP_URL="https://domain-anda.ac.id"

   NODE_ENV="production"
   PORT="3000"
   ```

---

### Langkah 4: Konfigurasi "Setup Node.js App" di cPanel

1. Di menu utama cPanel, cari dan buka **Setup Node.js App** (di bagian *Software*).
2. Klik tombol **Create Application**.
3. Isi formulir konfigurasi aplikasi:
   - **Node.js version**: Pilih versi **20.x** (disarankan versi 20 LTS atau 22).
   - **Application mode**: Pilih **Production**.
   - **Application root**: Isi dengan folder tempat Anda mengekstrak file, contoh: `baak-web`
   - **Application URL**: Pilih domain atau subdomain tujuan Anda (contoh: `baak.upy.ac.id` atau domain utama).
   - **Application startup file**: Ketik `server.js`  
     *(File `server.js` sudah disiapkan khusus sebagai entry point Passenger di proyek ini)*.
4. Klik tombol **Create** di kanan atas.
5. Setelah aplikasi berhasil dibuat, perhatikan teks di bagian atas halaman yang memuat perintah virtual environment, misalnya:
   ```bash
   source /home/username/nodevenv/baak-web/20/bin/activate && cd /home/username/baak-web
   ```
   *(Salin baris perintah ini untuk digunakan di Terminal)*.

---

### Langkah 5: Instalasi Dependensi & Migrasi Database via Terminal cPanel

1. Di dashboard cPanel, buka menu **Terminal**.
2. Tempel dan jalankan baris perintah aktivasi virtual environment yang sudah disalin tadi:
   ```bash
   source /home/username/nodevenv/baak-web/20/bin/activate && cd /home/username/baak-web
   ```
3. Pasang seluruh dependensi proyek:
   ```bash
   npm install
   ```
4. Generate Prisma Client untuk arsitektur server Linux:
   ```bash
   npx prisma generate
   ```
5. Sinkronkan struktur tabel ke database MySQL cPanel:
   ```bash
   npx prisma db push
   ```
6. Jalankan pemuatan data awal otentik BAAK UPY (19 formulir, kalender, layanan, akun admin):
   ```bash
   npx tsx prisma/seed.ts
   ```
7. Kompilasi build produksi Next.js:
   ```bash
   npm run build
   ```

> 💡 **Jika hosting Anda tidak memiliki fitur Terminal:**  
> 1. Pada menu **Setup Node.js App**, klik tombol **Run NPM Install**.  
> 2. Untuk database: Ekspor file SQL dari database lokal Anda lewat phpMyAdmin lokal, lalu impor file SQL tersebut ke database cPanel melalui **phpMyAdmin** cPanel.  
> 3. Lakukan build produksi di komputer lokal (`npm run build`), lalu unggah folder `.next` hasil build ke cPanel.

---

### Langkah 6: Restart & Uji Coba Website

1. Kembali ke menu **Setup Node.js App** di cPanel.
2. Cari aplikasi Anda, lalu klik tombol **Restart** (ikon putar).
3. Buka alamat domain website Anda di peramban:
   - Halaman Utama: `https://domain-anda.ac.id/`
   - Buku Tamu Mahasiswa: `https://domain-anda.ac.id/daftar-tamu`
   - Kalender Akademik: `https://domain-anda.ac.id/informasi/kalender-akademik`
   - Login Administrator: `https://domain-anda.ac.id/admin/login`

---

## 🛠️ Tips & Solusi Kendala di cPanel (Troubleshooting)

1. **Error: `Prisma Client could not locate the Query Engine for runtime...`**:
   - Skema Prisma di proyek ini sudah dilengkapi `binaryTargets = ["native", "debian-openssl-3.0.x", "debian-openssl-1.1.x", "rhel-openssl-1.0.x", "rhel-openssl-3.0.x"]`.
   - Cukup jalankan `npx prisma generate` di Terminal cPanel untuk memastikan engine Linux aktif.
2. **Error 500 / Passenger Incompatible Mode**:
   - Pastikan **Application startup file** diisi `server.js`.
   - Pastikan perintah `npm run build` sudah berhasil dijalankan sehingga folder `.next` tersedia.
3. **Memperbarui Versi / Update Kode di cPanel**:
   - Unggah berkas yang diperbarui.
   - Buka Terminal cPanel, aktifkan venv, lalu jalankan:
     ```bash
     npm run build
     ```
   - Klik **Restart** pada aplikasi di Setup Node.js App.
4. **Script Pembersihan Database** (`scripts/clean-db.ts`):
   - Untuk mereset seluruh tabel database ke kondisi kosong, jalankan:
     ```bash
     npx tsx scripts/clean-db.ts
     ```
   - Kemudian jalankan ulang seed: `npx tsx prisma/seed.ts`

---

## 📜 Hak Cipta & Lisensi

Hak Cipta &copy; 2026 **Biro Administrasi Akademik (BAAK) - Universitas PGRI Yogyakarta**.  
Seluruh isi berkas, formulir, dan ketentuan akademik merupakan hak milik Universitas PGRI Yogyakarta.
