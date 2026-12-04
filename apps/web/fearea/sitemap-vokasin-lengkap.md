# Sitemap VokasIn — Lengkap

> Disusun berdasarkan dokumen `sitemap.md` dan disesuaikan dengan arsitektur monorepo **Astro (`apps/web`) + NestJS (`apps/api`) + `@repo/shared`**. Nama rute, role, dan alur navigasi tetap dipertahankan.

## 1. Ringkasan struktur

- **Arsitektur** — Frontend Astro v7 (`apps/web/src/pages`) ↔ REST API NestJS v12 (`apps/api`) dengan kontrak DTO di `@repo/shared`
- **Publik / Tamu** — 6 rute
- **Guru Produktif (`guru_produktif`)** — 7 rute
- **Kaprogli (`kaprogli`)** — 3 rute
- **Administrator (`admin`)** — 5 rute
- **Total** — 21 rute halaman
- **Proteksi rute** — Astro Middleware (`apps/web/src/middleware.ts`) + NestJS Role Guard (`apps/api`)

## 2. Sitemap hierarkis

```text
VokasIn
├── Zona Publik / Tamu
│   ├── /                                      Beranda / Landing Page
│   ├── /login                                 Autentikasi & Demo Quick-Login
│   ├── /jelajah-kompetensi                    Katalog Eksplorasi SKKNI
│   ├── /roadmap                               Direktori Roadmap Program Keahlian
│   │   └── /roadmap/[programKeahlianId]       Peta Alur Belajar & Kurikulum Jurusan
│   └── /kunjungan-industri                    Panduan & Jadwal Penyelarasan Industri
│
├── Zona Guru Produktif — role: guru_produktif
│   ├── /guru                                  Dashboard Guru & Matriks Pembelajaran
│   │   ├── /guru/susun/[unitId]                Workspace Penyusunan Modul (Single Unit)
│   │   ├── /guru/susun/multi                   Workspace Modul Gabungan (Multi-Unit)
│   │   ├── /guru/tinjau                        Tinjauan Komparatif Modul vs SKKNI
│   │   ├── /guru/bahan-ajar                    Repositori Perangkat Ajar
│   │   │   └── /guru/bahan-ajar/[mapelId]      Detail Perangkat Ajar Spesifik Mapel
│   │   └── /guru/unggah-skkni                  Pengajuan Draf SKKNI Baru
│
├── Zona Kaprogli — role: kaprogli
│   ├── /kaprogli                              Dashboard Audit Kurikulum & Skill Delta
│   ├── /kaprogli/lab                          Manajemen Inventaris Lab & Kesiapan Alat
│   └── /kaprogli/unggah-skkni                 Kurasi & Pengunggahan SKKNI Jurusan
│
└── Zona Administrator — role: admin
    ├── /admin                                 Dashboard Analitik & Beban Institusi
    ├── /admin/pengguna                        Tata Kelola Akun & Penugasan Guru
    ├── /admin/skkni                           Master Data Unit & Standar SKKNI
    │   └── /admin/skkni/kandidat              Verifikasi Sinyal Pasar & Kandidat Unit
    └── /admin/pengaturan                      Konfigurasi Sistem & Parameter Penilaian
```

## 3. Diagram arsitektur navigasi

```mermaid
flowchart TD
    subgraph Public["Zona Publik / Tamu"]
        HOME["/ — Beranda / Landing Page"]
        LOGIN["/login — Autentikasi & Demo Quick-Login"]
        JELAJAH["/jelajah-kompetensi — Katalog SKKNI"]
        ROADMAP["/roadmap — Direktori Program Keahlian"]
        ROADMAPDET["/roadmap/[programKeahlianId] — Peta Alur Belajar"]
        KUNJUNGAN["/kunjungan-industri — Penyelarasan Industri & Magang"]
    end

    subgraph Guru["Zona Guru Produktif — guru_produktif"]
        GDASH["/guru — Dashboard & Jadwal JP"]
        GSUSUN["/guru/susun/[unitId] — Susun Modul Single Unit"]
        GMULTI["/guru/susun/multi — Susun Modul Multi-Unit"]
        GTINJAU["/guru/tinjau — Tinjauan & Audit Modul"]
        GBAHAN["/guru/bahan-ajar — Arsip Perangkat Ajar"]
        GBAHANDET["/guru/bahan-ajar/[mapelId] — Detail Perangkat Ajar"]
        GUPLOAD["/guru/unggah-skkni — Usulan SKKNI"]
    end

    subgraph Kaprogli["Zona Kaprogli — kaprogli"]
        KDASH["/kaprogli — Audit Kurikulum & Skill Delta"]
        KLAB["/kaprogli/lab — Inventaris Lab"]
        KUPLOAD["/kaprogli/unggah-skkni — Kurasi SKKNI Jurusan"]
    end

    subgraph Admin["Zona Administrator — admin"]
        ADASH["/admin — Analitik & Beban Institusi"]
        AUSER["/admin/pengguna — Manajemen Pengguna"]
        ASKKNI["/admin/skkni — Master Data SKKNI"]
        AKANDIDAT["/admin/skkni/kandidat — Kurasi Kandidat Kompetensi"]
        ASETTING["/admin/pengaturan — Pengaturan Sistem"]
    end

    HOME --> JELAJAH
    HOME --> ROADMAP
    HOME --> KUNJUNGAN
    HOME --> LOGIN
    ROADMAP --> ROADMAPDET

    LOGIN -->|Role guru_produktif| GDASH
    LOGIN -->|Role kaprogli| KDASH
    LOGIN -->|Role admin| ADASH

    GDASH --> GSUSUN
    GDASH --> GMULTI
    GDASH --> GBAHAN
    GDASH --> GUPLOAD
    GSUSUN --> GTINJAU
    GMULTI --> GTINJAU
    GBAHAN --> GBAHANDET

    KDASH --> KLAB
    KDASH --> KUPLOAD
    KDASH -. "Referensi linieritas" .-> ROADMAPDET

    ADASH --> AUSER
    ADASH --> ASKKNI
    ASKKNI --> AKANDIDAT
    ADASH --> ASETTING
```

## 4. Daftar lengkap rute, akses, dan integrasi API

| No. | Rute (`apps/web/src/pages`) | Halaman / fungsi | Akses | Integrasi Backend NestJS (`apps/api`) |
|---:|---|---|---|---|
| 1 | `/` (`index.astro`) | Beranda, value proposition, statistik dampak, pratinjau fitur, CTA | Publik | Client navigation |
| 2 | `/login` (`login.astro`) | Form login dan Quick Demo Role Switching untuk Guru, Kaprogli, Admin | Publik | `POST /api/auth/login`, `POST /api/auth/quick-login`, `POST /api/auth/logout` |
| 3 | `/jelajah-kompetensi` | Pencarian SKKNI berdasarkan kode, bidang kejuruan, atau kata kunci elemen; filter kategori/jurusan | Publik | `GET /api/skkni/units`, `POST /api/search/vector`, `GET /api/program-keahlian` |
| 4 | `/roadmap` (`roadmap/index.astro`) | Direktori program keahlian dan ringkasan kompetensi | Publik | `GET /api/program-keahlian` |
| 5 | `/roadmap/[programKeahlianId]` | Pohon kompetensi dan alur semester Fase E–F | Publik | `GET /api/roadmap/:programKeahlianId` |
| 6 | `/kunjungan-industri` | Mitra industri, MoU, rencana kunjungan, standar kompetensi, jadwal sinkronisasi | Publik | View statis & `GET /api/industri/mitra` |
| 7 | `/guru` (`guru/index.astro`) | Matriks beban mengajar, total JP, unit aktif, jadwal mingguan, draf modul | `guru_produktif` | `GET /api/guru/jadwal`, `GET /api/guru/jp-summary`, `GET /api/skkni/units` |
| 8 | `/guru/susun/[unitId]` | Workspace HITL untuk merumuskan tujuan belajar, praktikum, jobsheet, dan rubrik | `guru_produktif` | `GET /api/skkni/units/:unitId`, `GET /api/kaprogli/lab-tools`, `POST /api/modul-ajar/generate`; ekspor Markdown/print |
| 9 | `/guru/susun/multi` | Menggabungkan beberapa unit SKKNI menjadi satu modul praktikum terpadu | `guru_produktif` | `POST /api/modul-ajar/generate-multi` (Batch Synthesis & generator jobsheet PBL) |
| 10 | `/guru/tinjau` | Audit modul sebelum finalisasi; validasi saran AI dan referensi KUK | `guru_produktif` | `POST /api/modul-ajar/:id/audit`, `PATCH /api/modul-ajar/:id/publish` |
| 11 | `/guru/bahan-ajar` (`guru/bahan-ajar/index.astro`) | Repositori perangkat ajar mandiri/kolaboratif | `guru_produktif` | `GET /api/modul-ajar` |
| 12 | `/guru/bahan-ajar/[mapelId]` | Detail perangkat ajar, tampilan siap cetak, unduh PDF/Markdown | `guru_produktif` | `GET /api/modul-ajar/:mapelId` |
| 13 | `/guru/unggah-skkni` | Mengunggah atau mengusulkan SKKNI yang belum ada di katalog | `guru_produktif` | `POST /api/skkni/submissions` (file PDF/JSON; verifikasi Kaprogli/Admin) |
| 14 | `/kaprogli` (`kaprogli/index.astro`) | Audit kurikulum, Skill Delta Score, gap kompetensi, kesiapan guru | `kaprogli` | `GET /api/kaprogli/skill-delta`, `GET /api/kaprogli/gap-candidates`, `PATCH /api/kaprogli/gap/:id/review` |
| 15 | `/kaprogli/lab` | Inventaris alat/mesin/bahan praktikum, kondisi dan jumlah tersedia | `kaprogli` | `GET`/`POST`/`PATCH`/`DELETE /api/kaprogli/lab-tools` |
| 16 | `/kaprogli/unggah-skkni` | Pengunggahan dan kurasi SKKNI tingkat program keahlian | `kaprogli` | `POST /api/kaprogli/skkni-curation` |
| 17 | `/admin` (`admin/index.astro`) | Analitik institusi, guru aktif, distribusi JP, kesiapan lab, sinkronisasi SKKNI | `admin` | `GET /api/admin/analytics` |
| 18 | `/admin/pengguna` | Manajemen akun guru/Kaprogli, penugasan mapel, alokasi JP, perizinan | `admin` | `GET`/`POST`/`PATCH`/`DELETE /api/admin/users` |
| 19 | `/admin/skkni` (`admin/skkni/index.astro`) | Master unit SKKNI, status aktif/arsip, sinkronisasi berkas | `admin` | `GET /api/admin/skkni`, `POST /api/admin/skkni/sync`, `PATCH /api/admin/skkni/:id/status` |
| 20 | `/admin/skkni/kandidat` | Review kandidat kompetensi dari usulan/tren industri; approve/reject | `admin` | `GET /api/admin/skkni/candidates`, `POST /api/admin/skkni/candidates/:id/approve` & `/reject` |
| 21 | `/admin/pengaturan` | Nama sekolah, semester/tahun ajaran, ambang Skill Delta, kunci API AI, parameter generator | `admin` | `GET`/`PUT /api/admin/settings` |

## 5. Alur navigasi utama

1. **Pengunjung:** `/` → `/jelajah-kompetensi`, `/roadmap`, `/kunjungan-industri`, atau `/login`.
2. **Eksplorasi jurusan:** `/roadmap` → `/roadmap/[programKeahlianId]`.
3. **Guru:** `/login` → `/guru` → penyusunan single/multi-unit, arsip perangkat ajar, atau pengajuan SKKNI. Workspace penyusunan dapat dilanjutkan ke `/guru/tinjau`; arsip menuju detail mata pelajaran.
4. **Kaprogli:** `/login` → `/kaprogli` → inventaris lab atau kurasi SKKNI. Dashboard juga memiliki referensi linieritas menuju detail roadmap.
5. **Administrator:** `/login` → `/admin` → manajemen pengguna, master SKKNI, atau pengaturan. Master SKKNI menuju halaman kandidat kompetensi.

## 6. API endpoint (`apps/api` — NestJS)

| Domain | Endpoint | Method | Fungsi | Autentikasi |
|---|---|---|---|---|
| Auth | `/api/auth/login` | `POST` | Autentikasi API, validasi role, penerbitan cookie sesi | Publik |
| Auth | `/api/auth/quick-login`, `/api/auth/logout`, `/api/auth/me` | `POST`, `GET` | Quick role switch, logout, dan cek profil sesi aktif | Publik / Terautentikasi |
| Katalog & Pencarian | `/api/skkni/*`, `/api/search/vector`, `/api/program-keahlian`, `/api/roadmap/:id`, `/api/industri/mitra` | `GET`, `POST` | Katalog SKKNI, vector search (`VectorSearchRequest`), roadmap, mitra industri | Publik / Terautentikasi |
| Guru & Modul | `/api/guru/*`, `/api/modul-ajar/*` | `GET`, `POST`, `PATCH` | Jadwal/JP, generator modul HITL single & multi-unit, audit & arsip | `guru_produktif` |
| Kaprogli & Lab | `/api/kaprogli/*` | `GET`, `POST`, `PATCH`, `DELETE` | Skill Delta, review gap, CRUD alat lab, kurasi SKKNI | `kaprogli` |
| Admin | `/api/admin/*` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | Analitik, kelola akun & JP, master & kandidat SKKNI, pengaturan | `admin` |

> Seluruh kontrak DTO untuk endpoint di atas didefinisikan di `packages/shared/index.ts` (`@repo/shared`) dan dipanggil dari Astro (`apps/web`) menggunakan `import.meta.env.PUBLIC_API_URL`.

## 7. Proteksi rute dan role access

Proteksi utama di frontend berada pada **Astro Middleware** (`apps/web/src/middleware.ts`, mode SSR/on-demand rendering) menggunakan cookie `SESSION_COOKIE_NAME` yang diverifikasi ke backend NestJS (`GET /api/auth/me`):

- `/guru/*` memerlukan token sesi dengan `role === "guru_produktif"`.
- `/kaprogli/*` memerlukan token sesi dengan `role === "kaprogli"`.
- `/admin/*` memerlukan token sesi dengan `role === "admin"`.
- Jika sesi tidak ditemukan atau role tidak sesuai, pengguna dialihkan ke `/login`.
- Endpoint REST di `apps/api` tetap diproteksi di sisi server menggunakan NestJS Guard sesuai role.

## 8. Catatan konsistensi berdasarkan sumber

- Dokumen menyebut 4 zona akses: Publik, Guru Produktif, Kaprogli, dan Administrator.
- Total rute halaman dalam matriks adalah 21 dan dipetakan langsung ke file-based routing Astro (`apps/web/src/pages/`).
- Parameter rute dinamis dipertahankan sesuai sumber: `[programKeahlianId]`, `[unitId]`, dan `[mapelId]`.
- Relasi antarrute pada diagram menggambarkan alur yang secara eksplisit disebut dalam dokumen; diagram tidak menyatakan bahwa rute yang tidak terhubung tidak dapat diakses dengan cara lain.
