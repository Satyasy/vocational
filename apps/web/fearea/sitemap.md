# Sitemap & Arsitektur Navigasi — VokasIn

Dokumen ini menyajikan peta situs (*sitemap*), arsitektur informasi, matriks hak akses (*role-based access control*), alur navigasi pengguna (*user journey*), serta spesifikasi teknis mendalam untuk seluruh rute halaman di dalam platform **VokasIn**.

---

## 1. Ikhtisar & Matriks Aksesibilitas Halaman

Sistem VokasIn dibangun di atas arsitektur monorepo **Astro (`apps/web`) + NestJS (`apps/api`) + `@repo/shared` (`packages/shared`)**. Akses rute dibagi menjadi 4 zona utama yang dikontrol melalui **Astro Middleware** (`apps/web/src/middleware.ts`) dengan verifikasi sesi ke backend NestJS:
- **Publik / Tamu**: Dapat diakses tanpa autentikasi (Landing, Eksplorasi SKKNI, Roadmap, Login).
- **Guru Produktif (`/guru/*`)**: Khusus pendidik kejuruan untuk merancang modul ajar, jobsheet, rubrik, dan jadwal mengajar.
- **Kaprogli (`/kaprogli/*`)**: Ketua Program Keahlian untuk audit kurikulum, analisis gap (*Skill Delta*), manajemen lab, dan usulan kompetensi.
- **Administrator (`/admin/*`)**: Pengelola sistem sekolah untuk manajemen akun, beban mengajar institusi, dan tata kelola SKKNI.

| No | Path Rute (`apps/web/src/pages`) | Nama / Modul Halaman | Role Akses | Status Fitur | Integrasi API NestJS (`apps/api`) |
|:---|:---|:---|:---|:---|:---|
| 1 | `/` (`index.astro`) | Beranda / Landing Page & Value Proposition | Publik | Aktif (Produksi) | Client navigation |
| 2 | `/login` (`login.astro`) | Autentikasi Pengguna & Demo Quick-Login | Publik | Aktif (Produksi) | `POST /api/auth/login`, `POST /api/auth/quick-login` |
| 3 | `/jelajah-kompetensi` | Katalog Eksplorasi SKKNI Interaktif | Publik | Aktif (Produksi) | `GET /api/skkni/units`, `GET /api/program-keahlian` |
| 4 | `/roadmap` | Direktori Roadmap Program Keahlian | Publik | Aktif (Produksi) | `GET /api/program-keahlian` |
| 5 | `/roadmap/[programKeahlianId]` | Peta Alur Belajar & Kurikulum Jurusan | Publik | Aktif (Produksi) | `GET /api/roadmap/:programKeahlianId` |
| 6 | `/kunjungan-industri` | Panduan & Jadwal Penyelarasan Industri | Publik | Aktif (Produksi) | Data statis & `GET /api/industri/mitra` |
| 7 | `/guru` (`guru/index.astro`) | Dashboard Utama Guru & Matriks Pembelajaran | `guru_produktif` | Aktif (Produksi) | `GET /api/guru/jadwal`, `GET /api/guru/jp-summary` |
| 8 | `/guru/susun/[unitId]` | Workspace HITL Modul Ajar (Single Unit) | `guru_produktif` | Aktif (Produksi) | `POST /api/modul-ajar/generate`, Export Markdown/Print |
| 9 | `/guru/susun/multi` | Workspace Multi-Unit Kompetensi | `guru_produktif` | Aktif (Produksi) | `POST /api/modul-ajar/generate-multi` (Batch Synthesis) |
| 10 | `/guru/tinjau` | Tinjauan Komparatif Modul vs SKKNI | `guru_produktif` | Aktif (Produksi) | `POST /api/modul-ajar/:id/audit` & publikasi |
| 11 | `/guru/bahan-ajar` | Repositori Dokumen Perangkat Ajar | `guru_produktif` | Aktif (Produksi) | `GET /api/modul-ajar` (list modul terbitan guru) |
| 12 | `/guru/bahan-ajar/[mapelId]` | Detail Perangkat Ajar Spesifik Mapel | `guru_produktif` | Aktif (Produksi) | `GET /api/modul-ajar/:mapelId` (unduh & cetak) |
| 13 | `/guru/unggah-skkni` | Pengajuan Berkas SKKNI Baru oleh Guru | `guru_produktif` | Aktif (Produksi) | `POST /api/skkni/submissions` (parsir draf SKKNI) |
| 14 | `/kaprogli` (`kaprogli/index.astro`) | Dashboard Audit Kurikulum & Skill Delta | `kaprogli` | Aktif (Produksi) | `GET /api/kaprogli/skill-delta`, `PATCH /api/kaprogli/gap/:id/review` |
| 15 | `/kaprogli/lab` | Manajemen Inventaris Lab & Kesiapan Alat | `kaprogli` | Aktif (Produksi) | CRUD `/api/kaprogli/lab-tools` |
| 16 | `/kaprogli/unggah-skkni` | Kurasi & Pengunggahan SKKNI Jurusan | `kaprogli` | Aktif (Produksi) | `POST /api/kaprogli/skkni-curation` |
| 17 | `/admin` (`admin/index.astro`) | Dashboard Analitik & Beban Institusi | `admin` | Aktif (Produksi) | `GET /api/admin/analytics` |
| 18 | `/admin/pengguna` | Tata Kelola Akun & Penugasan Guru | `admin` | Aktif (Produksi) | CRUD `/api/admin/users`, alokasi Jam Pelajaran (JP) |
| 19 | `/admin/skkni` | Master Data Unit & Standar SKKNI | `admin` | Aktif (Produksi) | `POST /api/admin/skkni/sync`, `PATCH /api/admin/skkni/:id/status` |
| 20 | `/admin/skkni/kandidat` | Verifikasi Sinyal Pasar & Kandidat Unit | `admin` | Aktif (Produksi) | `POST /api/admin/skkni/candidates/:id/approve` & `/reject` |
| 21 | `/admin/pengaturan` | Konfigurasi Sistem & Parameter Penilaian | `admin` | Aktif (Produksi) | `GET`/`PUT /api/admin/settings` (bobot & integrasi LLM) |

---

## 2. Diagram Visual Arsitektur Navigasi

```mermaid
flowchart TD
    subgraph Public["🌐 Zona Publik"]
        R_HOME["/ (Landing Page)"]
        R_LOGIN["/login (Login Portal)"]
        R_JELAJAH["/jelajah-kompetensi (Katalog SKKNI)"]
        R_ROADMAP["/roadmap (Pilihan Jurusan)"]
        R_ROADMAP_DET["/roadmap/:programKeahlianId"]
        R_KUNJUNGAN["/kunjungan-industri"]
    end

    subgraph Guru["👨‍🏫 Zona Guru Produktif (/guru)"]
        G_DASH["/guru (Dashboard & Jadwal JP)"]
        G_SUSUN["/guru/susun/:unitId (HITL Workspace)"]
        G_MULTI["/guru/susun/multi (Multi-Unit Synth)"]
        G_TINJAU["/guru/tinjau (Review & Audit)"]
        G_BAHAN["/guru/bahan-ajar (Arsip Modul)"]
        G_BAHAN_DET["/guru/bahan-ajar/:mapelId"]
        G_UPLOAD["/guru/unggah-skkni (Usulan Dokumen)"]
    end

    subgraph Kaprogli["📊 Zona Kaprogli (/kaprogli)"]
        K_DASH["/kaprogli (Dashboard Skill Delta)"]
        K_LAB["/kaprogli/lab (Inventaris Lab & Kesiapan)"]
        K_UPLOAD["/kaprogli/unggah-skkni (Kurasi Jurusan)"]
    end

    subgraph Admin["⚙️ Zona Admin (/admin)"]
        A_DASH["/admin (Audit Beban & Analitik)"]
        A_USER["/admin/pengguna (Manajemen Akun Guru)"]
        A_SKKNI["/admin/skkni (Master Data SKKNI)"]
        A_KANDIDAT["/admin/skkni/kandidat (Kurasi Unit Baru)"]
        A_SETTING["/admin/pengaturan (Konfigurasi Global)"]
    end

    %% Routing Flow
    R_HOME --> R_JELAJAH
    R_HOME --> R_ROADMAP
    R_HOME --> R_KUNJUNGAN
    R_HOME --> R_LOGIN
    R_ROADMAP --> R_ROADMAP_DET

    R_LOGIN -->|Role: guru_produktif| G_DASH
    R_LOGIN -->|Role: kaprogli| K_DASH
    R_LOGIN -->|Role: admin| A_DASH

    %% Guru Flow
    G_DASH --> G_SUSUN
    G_DASH --> G_MULTI
    G_DASH --> G_BAHAN
    G_DASH --> G_UPLOAD
    G_SUSUN --> G_TINJAU
    G_MULTI --> G_TINJAU
    G_BAHAN --> G_BAHAN_DET

    %% Kaprogli Flow
    K_DASH --> K_LAB
    K_DASH --> K_UPLOAD
    K_DASH -. Ref Linieritas .-> R_ROADMAP_DET

    %% Admin Flow
    A_DASH --> A_USER
    A_DASH --> A_SKKNI
    A_SKKNI --> A_KANDIDAT
    A_DASH --> A_SETTING
```

---

## 3. Spesifikasi Rinci Seluruh Rute

> **Catatan Arsitektur Monorepo:** Seluruh halaman UI berada di `apps/web/src/pages/` (**Astro v7**). Komunikasi data ke backend dilakukan lewat HTTP `fetch` ke `import.meta.env.PUBLIC_API_URL` (**NestJS v12** di `apps/api`), menggunakan tipe DTO bersama dari `@repo/shared`.

### 3.1. Rute Publik (Unauthenticated)

#### 1. `/` — Landing Page & Beranda (`src/pages/index.astro`)
- **Deskripsi:** Halaman penyambutan utama yang menjelaskan diferensiasi VokasIn sebagai asisten HITL (*Human-in-the-Loop*) untuk guru SMK dan kaprogli. Menampilkan statistik dampak, pratinjau fitur, dan call-to-action ke login.
- **Komponen Utama:** Hero banner interaktif, ringkasan manfaat, simulasi kartu SKKNI, CTA Button.
- **Data Input / Output:** Tidak ada input pengguna. Output: Konten edukasi dan rute navigasi.
- **Alur Transisi:** Navigasi ke `/login`, `/jelajah-kompetensi`, `/roadmap`, atau `/kunjungan-industri`.

#### 2. `/login` — Portal Autentikasi Pengguna (`src/pages/login.astro`)
- **Deskripsi:** Halaman login dengan formulir kredensial dan tombol *Quick Demo Role Switching* untuk pengujian kilat (Guru, Kaprogli, Admin).
- **Komponen Utama:** `LoginForm`, pilihan switch akun cepat, pesan peringatan kesalahan sesi.
- **Dependensi API & Shared:** `POST /api/auth/login`, `POST /api/auth/quick-login`, `POST /api/auth/logout` di `apps/api` (`AuthModule`), kontrak DTO login di `@repo/shared`.
- **Alur Transisi:** Redirect otomatis setelah session cookie tervalidasi ke `/guru`, `/kaprogli`, atau `/admin`.

#### 3. `/jelajah-kompetensi` — Eksplorasi SKKNI Interaktif (`src/pages/jelajah-kompetensi.astro`)
- **Deskripsi:** Katalog publik dokumen Standar Kompetensi Kerja Nasional Indonesia yang telah distrukturkan ke format digital. Pengguna dapat mencari unit kompetensi berdasarkan kode, bidang kejuruan, atau kata kunci elemen (mendukung *vector/semantic search*).
- **Komponen Utama:** Input pencarian multi-parameter, chip filter kategori industri/jurusan, tabel/kartu elemen kompetensi dan kriteria unjuk kerja (KUK).
- **Dependensi API:** `GET /api/skkni/units`, `POST /api/search/vector` (`VectorSearchRequest` dari `@repo/shared`), `GET /api/program-keahlian`.

#### 4. `/roadmap` — Direktori Program Keahlian (`src/pages/roadmap/index.astro`)
- **Deskripsi:** Indeks program keahlian SMK (seperti TKJ, RPL, DKV, Mekatronika) yang tersedia pada institusi vokasi terkait.
- **Komponen Utama:** Kartu kejuruan interaktif dengan ringkasan jumlah kompetensi dan konsentrasi keahlian.
- **Alur Transisi:** Klik kartu jurusan membuka `/roadmap/[programKeahlianId]`.

#### 5. `/roadmap/[programKeahlianId]` — Peta Alur Belajar & Kurikulum Jurusan (`src/pages/roadmap/[programKeahlianId].astro`)
- **Deskripsi:** Visualisasi pohon kompetensi dan alur semester bagi jurusan tertentu. Memetakan unit SKKNI mana yang diajarkan pada Fase E (Kelas X) hingga Fase F (Kelas XI - XII).
- **Komponen Utama:** Timeline semester, pemetaan linieritas SKKNI vs KUK industri, indikator kesiapan materi.
- **Data Dinamis:** Parameter `programKeahlianId` (misal: `pk-tkj`, `pk-rpl`) via `GET /api/roadmap/:programKeahlianId`.

#### 6. `/kunjungan-industri` — Penyelarasan Industri & Magang (`src/pages/kunjungan-industri.astro`)
- **Deskripsi:** Informasi integrasi kurikulum dengan mitra industri nyata (MoU, rencana kunjungan industri, sertifikasi mitra seperti TBIG, Axioo, Mikrotik).
- **Komponen Utama:** Daftar industri rekanan, standar kompetensi industri yang disyaratkan, jadwal sinkronisasi.

---

### 3.2. Zona Guru Produktif (`/guru/*`)

#### 7. `/guru` — Dashboard Guru & Pengaturan Beban Mengajar (`src/pages/guru/index.astro`)
- **Deskripsi:** Beranda kerja guru produktif. Menampilkan matriks beban mengajar real-time (total JP diampu), daftar unit SKKNI aktif, jadwal mingguan, serta draf modul ajar yang belum selesai.
- **Komponen Utama:** `GuruTabsContainer`, `GuruUnitListPaginated`, `AsistenKebutuhanModul`, `DraftStatusBar`, kalkulator JP.
- **Dependensi API:** `GET /api/guru/jadwal`, `GET /api/guru/jp-summary`, `GET /api/skkni/units?program=...` di `apps/api`.
- **Alur Transisi:** Membuka workspace penyusunan (`/guru/susun/[unitId]` atau `/guru/susun/multi`), arsip modul (`/guru/bahan-ajar`), atau pengajuan SKKNI.

#### 8. `/guru/susun/[unitId]` — Workspace Penyusunan Modul Ajar Single Unit (`src/pages/guru/susun/[unitId].astro`)
- **Deskripsi:** Ruang kerja utama Human-in-the-Loop. Guru memilih elemen SKKNI, memvalidasi ketersediaan alat lab, dan memicu AI untuk merumuskan tujuan pembelajaran, skenario praktikum, jobsheet step-by-step, dan rubrik penilaian.
- **Komponen Utama:** Editor interaktif modul, detektor kesiapan alat lab (peringatan alat hilang), selector skenario ajar, tombol validasi/accept AI.
- **Dependensi API:** `GET /api/skkni/units/:unitId`, `GET /api/kaprogli/lab-tools?program=...`, `POST /api/modul-ajar/generate`.
- **Alur Transisi:** Simpan draf, cetak/ekspor, atau lanjut ke `/guru/tinjau`.

#### 9. `/guru/susun/multi` — Workspace Modul Gabungan Multi-Unit (`src/pages/guru/susun/multi.astro`)
- **Deskripsi:** Alat canggih untuk mengombinasikan beberapa unit SKKNI sekaligus menjadi 1 modul ajar praktikum terpadu (proyek lintas kompetensi).
- **Komponen Utama:** Unit picker multi-select, penyeimbang jam pelajaran, generator jobsheet berbasis proyek (PBL).
- **Dependensi API:** `POST /api/modul-ajar/generate-multi`.
- **Alur Transisi:** Tinjau hasil sintesis di `/guru/tinjau`.

#### 10. `/guru/tinjau` — Tinjauan & Audit Modul Ajar (`src/pages/guru/tinjau.astro`)
- **Deskripsi:** Layar audit sebelum modul difinalisasi. Memastikan 100% saran AI telah dikonfirmasi eksplisit oleh guru dan seluruh rujukan KUK tercantum dengan jelas.
- **Komponen Utama:** Checklist kepatuhan standar, perbandingan side-by-side SKKNI vs Konten Ajar, tombol terbitkan modul.
- **Dependensi API:** `POST /api/modul-ajar/:id/audit`, `PATCH /api/modul-ajar/:id/publish`.

#### 11. `/guru/bahan-ajar` — Direktori Perangkat Ajar (`src/pages/guru/bahan-ajar/index.astro`)
- **Deskripsi:** Repositori arsip perangkat ajar mandiri dan kolaboratif yang siap diajarkan di kelas.
- **Komponen Utama:** Filter per mata pelajaran/fase, status kelengkapan (Jobsheet, Rubrik, Lembar Kerja).
- **Alur Transisi:** Klik mata pelajaran untuk masuk ke `/guru/bahan-ajar/[mapelId]`.

#### 12. `/guru/bahan-ajar/[mapelId]` — Detail Perangkat Ajar Spesifik (`src/pages/guru/bahan-ajar/[mapelId].astro`)
- **Deskripsi:** Lembar kerja spesifik per mata pelajaran. Menyediakan pratinjau cetak (*print-ready view*) dan tombol unduh dokumen PDF/Markdown.
- **Komponen Utama:** Tampilan dokumen formal standar Kurikulum Merdeka, panduan instruktur praktikum.
- **Dependensi API:** `GET /api/modul-ajar/:mapelId`.

#### 13. `/guru/unggah-skkni` — Pengajuan Draf SKKNI Baru (`src/pages/guru/unggah-skkni.astro`)
- **Deskripsi:** Formulir bagi guru untuk mengunggah atau mengusulkan dokumen SKKNI baru yang belum ada di katalog sistem.
- **Komponen Utama:** File uploader (PDF/JSON), parser ekstraktor unit dasar, status verifikasi oleh Kaprogli/Admin.
- **Dependensi API:** `POST /api/skkni/submissions` (multipart/JSON ke `apps/api`).

---

### 3.3. Zona Ketua Program Keahlian (`/kaprogli/*`)

#### 14. `/kaprogli` — Dashboard Audit Kurikulum & Skill Delta (`src/pages/kaprogli/index.astro`)
- **Deskripsi:** Ruang kontrol Kaprogli untuk mengevaluasi keselarasan kurikulum jurusan dengan standar industri. Menampilkan metrik *Skill Delta Score*, daftar kompetensi berisiko (gap tinggi), dan ringkasan kesiapan guru.
- **Komponen Utama:** Kartu metrik circular progress (Skill Delta Index), daftar gap kandidat unit, tombol tinjau usulan.
- **Dependensi API:** `GET /api/kaprogli/skill-delta`, `GET /api/kaprogli/gap-candidates`, `PATCH /api/kaprogli/gap/:id/review`, `GET /api/kaprogli/guru`, `GET /api/kaprogli/mapel`.

#### 15. `/kaprogli/lab` — Manajemen Inventaris Lab & Kesiapan Praktikum (`src/pages/kaprogli/lab.astro`)
- **Deskripsi:** Manajemen alat, mesin, dan bahan praktikum di laboratorium jurusan. Data ini menjadi acuan sistem saat guru menyusun modul ajar agar praktikum yang dirancang realistis.
- **Komponen Utama:** Tabel inventaris alat, status kondisi (Baik, Rusak, Butuh Kalibrasi), jumlah unit tersedia, modal tambah/edit alat.
- **Dependensi API:** `GET`/`POST`/`PATCH`/`DELETE /api/kaprogli/lab-tools` di `apps/api` (`LabModule`).

#### 16. `/kaprogli/unggah-skkni` — Kurasi & Pengunggahan SKKNI Jurusan (`src/pages/kaprogli/unggah-skkni.astro`)
- **Deskripsi:** Portal pengunggahan SKKNI tingkat program keahlian dengan validasi kelengkapan elemen sebelum diajukan ke administrator institusi.
- **Komponen Utama:** Dropzone dokumen, pemetaan jurusan target, status penelaahan admin.
- **Dependensi API:** `POST /api/kaprogli/skkni-curation`.

---

### 3.4. Zona Administrator Sekolah (`/admin/*`)

#### 17. `/admin` — Dashboard Administrasi & Beban Sekolah (`src/pages/admin/index.astro`)
- **Deskripsi:** Ringkasan analitik institusional menyeluruh: total guru aktif, distribusi jam pelajaran (JP), rasio kesiapan lab seluruh jurusan, dan status sinkronisasi SKKNI.
- **Komponen Utama:** `AdminTopbar`, `AdminAnalytics` (grafik beban mengajar, metrik kurikulum).
- **Dependensi API:** `GET /api/admin/analytics`.

#### 18. `/admin/pengguna` — Tata Kelola Pengguna & Penugasan Mengajar (`src/pages/admin/pengguna.astro`)
- **Deskripsi:** Manajemen akun guru dan kaprogli. Administrator dapat mengatur penugasan mata pelajaran, alokasi jam mengajar per minggu, serta perizinan akun.
- **Komponen Utama:** Tabel pengguna dengan fitur pencarian/filter, modal edit peran, konfigurasi alokasi JP.
- **Dependensi API:** `GET`/`POST`/`PATCH`/`DELETE /api/admin/users`.

#### 19. `/admin/skkni` — Master Data SKKNI Nasional (`src/pages/admin/skkni/index.astro`)
- **Deskripsi:** Pusat pengelolaan seluruh database SKKNI yang aktif di sekolah. Mengatur apakah suatu unit berlaku, diarsipkan, atau disesuaikan dengan edisi terbaru Kemnaker/BNSP.
- **Komponen Utama:** Tabel master unit kompetensi, pencarian nomor registrasi SKKNI, tombol sinkronisasi berkas.
- **Dependensi API:** `GET /api/admin/skkni`, `POST /api/admin/skkni/sync`, `PATCH /api/admin/skkni/:id/status`.

#### 20. `/admin/skkni/kandidat` — Kurasi Kandidat Kompetensi Sinyal Industri (`src/pages/admin/skkni/kandidat.astro`)
- **Deskripsi:** Layar peninjauan kompetensi baru yang diusulkan oleh guru/kaprogli atau dideteksi dari tren industri yang belum masuk SKKNI formal. Admin dapat menyetujui (*approve*) atau menolak (*reject*) integrasi ke sistem.
- **Komponen Utama:** Kartu review kandidat, metrik kebutuhan industri, komparator kompetensi.
- **Dependensi API:** `GET /api/admin/skkni/candidates`, `POST /api/admin/skkni/candidates/:id/approve`, `POST /api/admin/skkni/candidates/:id/reject`.

#### 21. `/admin/pengaturan` — Konfigurasi Parameter Institusi (`src/pages/admin/pengaturan.astro`)
- **Deskripsi:** Konfigurasi global sekolah (Nama Sekolah, Semester/Tahun Ajaran Aktif, Nilai Ambang Batas Skill Delta, Integrasi Kunci API AI).
- **Komponen Utama:** Form pengaturan sistem, switcher tahun ajaran, manajemen parameter generator modul.
- **Dependensi API:** `GET`/`PUT /api/admin/settings`.

---

## 4. API Endpoints (`apps/api` — NestJS)

| Domain / Modul | Endpoint | Method | Fungsi & Deskripsi | Autentikasi |
|:---|:---|:---|:---|:---|
| Auth | `/api/auth/login` | `POST` | Autentikasi via API, validasi role, dan penerbitan sesi cookie | Publik |
| Auth | `/api/auth/quick-login` | `POST` | Demo quick role switching (Guru, Kaprogli, Admin) | Publik |
| Auth | `/api/auth/logout` | `POST` | Menghapus sesi cookie pengguna | Terautentikasi |
| Auth | `/api/auth/me` | `GET` | Mengambil profil & role sesi aktif (dipakai oleh Astro Middleware) | Terautentikasi |
| SKKNI & Search | `/api/skkni/*`, `/api/search/vector` | `GET`, `POST` | Katalog SKKNI, pencarian vektor (`VectorSearchRequest`), pengajuan draf | Publik / Terautentikasi |
| Roadmap & Industri | `/api/program-keahlian`, `/api/roadmap/:id`, `/api/industri/mitra` | `GET` | Direktori jurusan, peta alur Fase E–F, data mitra industri | Publik |
| Guru & Modul | `/api/guru/*`, `/api/modul-ajar/*` | `GET`, `POST`, `PATCH` | Jadwal & JP guru, generate modul HITL single/multi-unit, audit & arsip | `guru_produktif` |
| Kaprogli & Lab | `/api/kaprogli/*` | `GET`, `POST`, `PATCH`, `DELETE` | Skill Delta, review gap kandidat, CRUD inventaris lab, kurasi SKKNI | `kaprogli` |
| Admin | `/api/admin/*` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | Analitik institusi, kelola user & JP, master SKKNI, approve/reject kandidat, pengaturan | `admin` |

> **Catatan Kontrak:** Seluruh request/response DTO pada endpoint di atas wajib didefinisikan terlebih dahulu di `packages/shared/index.ts` (`@repo/shared`) sebelum diimplementasikan di NestJS maupun dikonsumsi oleh Astro.

---

## 5. Ringkasan Guard & Astro Middleware Proteksi Rute

- Proteksi rute sisi frontend dikonfigurasi melalui **Astro Middleware** pada `apps/web/src/middleware.ts` (menggunakan mode SSR/on-demand rendering pada `astro.config.mjs`).
- Pemeriksaan cookie sesi (`SESSION_COOKIE_NAME`) dan validasi token/sesi ke `apps/api` (`GET /api/auth/me`):
  - Rute berawalan `/guru` **wajib** memiliki sesi valid dengan `role === "guru_produktif"`.
  - Rute berawalan `/kaprogli` **wajib** memiliki sesi valid dengan `role === "kaprogli"`.
  - Rute berawalan `/admin` **wajib** memiliki sesi valid dengan `role === "admin"`.
  - Apabila sesi tidak ditemukan atau role tidak cocok, pengguna secara otomatis dialihkan ke `/login`.
- Di sisi backend (`apps/api`), setiap endpoint terproteksi tetap wajib dijaga oleh NestJS Auth & Role Guard (`@Roles(...)`) agar keamanan tidak hanya bergantung pada frontend.
