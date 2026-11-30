# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## BI SADAR — Sistem Informasi Pengelolaan Aset dan Pelaporan Kerusakan

**Kantor Perwakilan Bank Indonesia Cirebon — Frontend Interactive Prototype**

| Metadata | Keterangan |
|---|---|
| Versi | 1.0 — Frontend Interactive Prototype |
| Tanggal | 1 Desember 2026 |
| Produk | BI SADAR |
| Instansi | Kantor Perwakilan Bank Indonesia Cirebon (KPwBI Cirebon) |
| Pengguna | Admin Logistik dan Pengguna Biasa/Pegawai |
| Platform | Responsive web application (desktop dan smartphone) |
| Tahap pengembangan | Frontend interactive prototype saja |
| Status data | Mock data dan in-memory state; reset ke kondisi awal setelah refresh |
| Backend/database | Tidak termasuk scope |
| Status dokumen | Baseline kebutuhan disusun dari laporan KP, PRD Flutter v2.0, dan keputusan pemilik produk |

---

## 1. Ringkasan Produk

BI SADAR merupakan aplikasi pengelolaan aset dan pelaporan kerusakan yang ditujukan untuk mendukung aktivitas pengelolaan aset di Kantor Perwakilan Bank Indonesia Cirebon. Sistem menyediakan akses informasi aset melalui pencarian dan pemindaian QR Code, pengelolaan data aset oleh Admin, pelaporan kerusakan oleh pegawai, pencatatan temuan internal oleh Admin, pengelolaan maintenance, notifikasi perkembangan, dan ekspor dokumen PDF.

Rancangan ini berangkat dari masalah yang diidentifikasi dalam laporan Kerja Praktik, yaitu informasi pada daftar aset yang terbatas, potensi duplikasi barcode karena belum adanya validasi keunikan, navigasi aplikasi yang belum mudah digunakan, serta belum tersedianya fasilitas pelaporan kerusakan aset bagi pengguna biasa. PRD Flutter BI SADAR v2.0 menjadi referensi tambahan untuk memperjelas pengalaman pengguna, riwayat pembaruan laporan, pencatatan maintenance, pemindaian QR, dan ekspor dokumen.

**Hasil yang diminta pada tahap ini bukan aplikasi produksi.** Hasilnya adalah frontend interactive prototype yang dapat dicoba untuk menguji struktur navigasi, tampilan, dan perilaku utama. Pengguna dapat berpindah halaman, memilih role demo, mencari dan memfilter aset, melakukan simulasi pemindaian QR, mengisi form, menjalankan validasi, membuat laporan atau temuan, memperbarui status, melihat notifikasi, serta melihat preview dan mengunduh PDF simulasi.

Seluruh perubahan data hanya berlaku selama sesi prototype. Setelah browser di-refresh, aplikasi harus kembali ke mock data awal. Tidak ada backend, API, database, autentikasi Microsoft sungguhan, maupun penyimpanan persisten.

### 1.1 Masalah utama

| ID | Masalah | Dampak bagi pengguna | Arah solusi |
|---|---|---|---|
| P-01 | Informasi pada daftar aset terbatas. | Pengguna harus membuka detail untuk melihat informasi penting dan proses pencarian menjadi kurang efisien. | Perbaiki hierarki informasi daftar aset, pencarian, dan filter. |
| P-02 | Tidak ada validasi keunikan barcode saat input aset. | Dua aset dapat tercatat dengan barcode yang sama dan identitas aset menjadi sulit diverifikasi. | Validasi keunikan nomor inventaris dan QR Code di sisi frontend prototype. |
| P-03 | Navigasi antarhalaman belum menyediakan jalur yang mudah dipahami pengguna akhir. | Pengguna kesulitan berpindah halaman dan memahami cara menggunakan aplikasi secara mandiri. | Sediakan dashboard, navigasi berdasarkan role, dan alur tugas yang konsisten. |
| P-04 | Pengguna biasa belum dapat melaporkan kerusakan aset melalui aplikasi. | Kerusakan harus disampaikan melalui jalur di luar aplikasi dan perkembangan penanganan sulit ditelusuri. | Sediakan pelaporan kerusakan, Laporan Saya, riwayat pembaruan, dan notifikasi. |

Sumber masalah P-01 sampai P-04 adalah analisis PIECES pada Bab III laporan KP. Fitur Temuan Internal, riwayat pembaruan laporan yang terstruktur, serta beberapa rincian maintenance merupakan pengembangan yang disetujui dari PRD Flutter dan keputusan pemilik produk.

### 1.2 Tujuan produk

1. Membantu Admin mengelola data aset melalui form yang terstruktur dan mencegah duplikasi identitas aset.
2. Memudahkan pegawai menemukan aset melalui pencarian, filter, dan pemindaian QR Code.
3. Memungkinkan pegawai mengirim laporan kerusakan beserta foto bukti dan memantau perkembangan laporan miliknya.
4. Memungkinkan Admin mencatat temuan kerusakan internal tanpa membuat laporan kepada dirinya sendiri.
5. Menyediakan pencatatan jadwal, pelaksanaan, dan riwayat maintenance yang terhubung dengan aset.
6. Menyediakan notifikasi in-app untuk kejadian yang relevan bagi Admin dan pelapor.
7. Menyediakan preview dan ekspor PDF untuk rekap data aset, laporan/temuan kerusakan, serta maintenance.
8. Memvalidasi pengalaman pengguna dan alur kerja sebelum pengembangan backend atau integrasi sistem produksi.

---

## 2. Urutan Acuan dan Aturan Konflik Dokumen

Urutan acuan untuk penyusunan dan implementasi PRD ini:

1. **Keputusan eksplisit pemilik produk dalam percakapan** — menjadi keputusan final untuk detail yang sudah dikonfirmasi.
2. **`LaporanKP-implementatif (2).docx`** — acuan utama untuk konteks BI SADAR, hasil analisis PIECES, tujuan kerja praktik, dua kelompok pengguna, kebutuhan fungsional KF-01 sampai KF-17, Information Architecture, dan user flow yang dilaporkan.
3. **`prd.md` BI SADAR Flutter v2.0** — referensi tambahan untuk eksplorasi alur, Laporan Saya, catatan Admin, Temuan Internal, riwayat pembaruan, maintenance, notifikasi, dan ekspor PDF. Ketentuan yang bertentangan dengan keputusan terbaru harus disesuaikan.
4. **`PRD_Amora_BnB_Frontend_Interactive_Prototype_v1.1.md`** — acuan format dokumentasi, pemisahan mock data/UI/logika simulasi, acceptance criteria, batasan in-memory, dan instruksi implementasi bertahap. Aturan bisnis Amora BnB tidak boleh disalin ke BI SADAR.

### 2.1 Keputusan final yang sudah dikonfirmasi

- Dua role: Admin dan Pengguna Biasa.
- Login berupa simulasi frontend dengan pemilihan role demo; bukan SSO Microsoft.
- Hanya Pengguna Biasa yang mengirim Laporan Kerusakan. Admin mencatat Temuan Internal melalui alur terpisah.
- Admin dapat melihat dan menindaklanjuti seluruh laporan. Pengguna hanya dapat melihat laporan miliknya.
- Nomor inventaris dan nilai QR Code merupakan dua identitas berbeda; keduanya wajib unik.
- QR Code menjadi satu-satunya format kode yang dipindai. Sediakan kamera dan input manual sebagai alternatif.
- Jenis lokasi: Gedung Kantor atau Rumah Dinas. Lantai dipilih dari daftar hanya untuk Gedung Kantor. Nama ruangan berupa input teks bebas.
- Empat nilai `status_aset`: Baik, Rusak, Pemeliharaan, Nonaktif.
- Penghapusan aset menggunakan penonaktifan/soft-delete. Aset Nonaktif tidak muncul pada daftar aktif secara default, tetapi tetap dapat ditemukan melalui filter dan detailnya tetap dapat dibuka melalui QR.
- Aset Nonaktif tidak dapat menerima laporan kerusakan baru melalui form pengguna.
- Tingkat kerusakan: Ringan, Sedang, Berat.
- Foto laporan kerusakan dan foto Temuan Internal wajib dilampirkan.
- Keterangan laporan kerusakan 10–500 karakter; foto JPEG/PNG/WebP maksimal 5 MB.
- Identitas pelapor diambil dari akun demo yang sedang aktif.
- Status laporan: Baru, Dalam Penanganan, Selesai, Ditolak. Alasan penolakan wajib diisi.
- Setiap perubahan status laporan mewajibkan catatan Admin dan masuk ke timeline; pengguna menerima notifikasi pembaruan.
- Temuan Internal tidak menggunakan workflow laporan Baru/Dalam Penanganan/Selesai. Setelah menyimpan temuan, Admin dapat memperbarui status aset, membuat jadwal maintenance, atau mencatat penanganan langsung.
- Maintenance memiliki jadwal, status pekerjaan, tanggal aktual, keterangan, dan hasil. Tidak ada field PIC teknisi.
- Status aset tidak berubah otomatis karena laporan atau maintenance selesai; Admin menentukan status akhir secara manual.
- Notifikasi maintenance dibuat satu kali ketika jadwal masuk rentang tujuh hari ke depan. Notifikasi duplikasi QR hanya berupa pesan validasi pada form.
- PDF memiliki tiga jenis: Data Aset, Laporan Kerusakan (termasuk Temuan Internal dengan penanda sumber), dan Maintenance. Filter digunakan sebelum preview dan unduh.
- Jumlah mock data awal: 20 aset, 8 laporan kerusakan, 5 Temuan Internal, 10 record maintenance, dan 8–10 notifikasi.
- Target layout: desktop dan smartphone.
- Testing meliputi acceptance criteria fungsional dan usability testing.

### 2.2 Catatan sumber dan revisi pemetaan KF

Dalam narasi User Flow Lapor Kerusakan pada laporan KP halaman 25 terdapat kesalahan pemetaan kode: notifikasi disebut KF-15 dan tindak lanjut disebut KF-17. Berdasarkan tabel kebutuhan fungsional, notifikasi adalah KF-16, tindak lanjut adalah KF-13, riwayat maintenance adalah KF-15, dan ekspor PDF adalah KF-17. PRD ini menggunakan pemetaan berdasarkan definisi KF pada tabel kebutuhan fungsional, bukan nomor yang salah pada narasi tersebut.

### 2.3 Traceability kebutuhan fungsional KF-01 sampai KF-17

| Kode | Kebutuhan pada laporan KP | Implementasi prototype | Catatan kesesuaian |
|---|---|---|---|
| KF-01 | Tampilan berbeda untuk Admin dan Pengguna Biasa. | Login demo dan navigasi berdasarkan role. | Dipenuhi melalui simulasi role, bukan autentikasi Microsoft. |
| KF-02 | Dashboard sebagai halaman awal dan pusat navigasi. | Dashboard Admin dan Dashboard Pengguna. | Angka dan pintasan mengikuti role. |
| KF-03 | Ringkasan total aset, aset baik, aset rusak pada dashboard Admin. | KPI Admin dihitung dari fixture/state aset. | Status Pemeliharaan dan Nonaktif ditampilkan terpisah, bukan digabung ke Baik/Rusak. |
| KF-04 | Daftar aset dengan informasi utama. | Daftar aset berisi foto, nama, nomor inventaris, lokasi, status, indikator maintenance. | Kolom dipadatkan agar berbeda dari halaman detail. |
| KF-05 | Detail informasi per aset. | Detail aset berisi identitas, QR, lokasi, status, foto, keterangan, dan riwayat terkait. | Riwayat maintenance dibaca dari record maintenance, bukan diketik sebagai teks riwayat pada form aset. |
| KF-06 | Pencarian dan filter berdasarkan judul, nomor, lokasi, kondisi. | Search nama/judul dan nomor inventaris; filter lokasi dan status aset. | Istilah kondisi pada laporan dipetakan ke empat nilai status aset yang disetujui. |
| KF-07 | Pemindaian barcode untuk membuka informasi aset. | QR scanner kamera dan input manual. | QR Code saja; barcode 1D tidak termasuk. |
| KF-08 | Admin melakukan CRUD data aset. | Create, read, update, dan soft-delete melalui status Nonaktif. | Tidak ada hard-delete karena histori aset perlu dipertahankan. |
| KF-09 | Form aset memuat nama, QR, lantai, ruangan, kondisi, foto, riwayat maintenance, keterangan. | Form aset memuat identitas, lokasi kondisional, status, foto, keterangan. | Riwayat maintenance ditampilkan otomatis pada detail aset berdasarkan record maintenance; tidak diinput manual saat membuat aset. |
| KF-10 | Validasi keunikan barcode saat input. | Validasi unik QR Code; nomor inventaris juga wajib unik sesuai keputusan produk. | QR dinormalisasi dengan trim dan perbandingan case-insensitive. |
| KF-11 | Admin memperbarui lokasi dan kondisi aset. | Admin mengedit lokasi dan `status_aset`. | Status yang tersedia: Baik, Rusak, Pemeliharaan, Nonaktif. |
| KF-12 | Pengguna Biasa melaporkan kerusakan. | Form Laporan Kerusakan dengan tingkat kerusakan, keterangan, foto wajib. | Identitas pelapor berasal dari role demo aktif. |
| KF-13 | Admin melihat dan menindaklanjuti laporan. | Daftar/detail laporan, perubahan status, catatan wajib, timeline. | Catatan dan status tidak menimpa riwayat sebelumnya. |
| KF-14 | Admin mencatat kondisi dan jadwal maintenance. | Modul maintenance dengan jadwal, status pekerjaan, tanggal aktual, dan hasil. | Status aset tetap diperbarui manual oleh Admin. |
| KF-15 | Riwayat maintenance tampil pada detail aset. | Detail aset menampilkan semua record maintenance terkait. | Dihasilkan dari data maintenance yang terhubung ke asset ID. |
| KF-16 | Notifikasi untuk maintenance mendekat dan laporan baru. | Notification center in-app untuk Admin; notifikasi pembaruan laporan bagi pelapor sebagai pengembangan yang disetujui. | Tidak ada push notification. |
| KF-17 | Admin mengekspor data aset PDF. | Tiga jenis PDF: Data Aset, Laporan Kerusakan termasuk Temuan Internal, dan Maintenance. | Ekspor mengikuti filter aktif dan menyediakan preview. |

Fitur Temuan Internal, laporan pribadi beserta timeline, soft-delete, dan rekap PDF tambahan merupakan perluasan yang disetujui dari PRD Flutter/keputusan pemilik produk; bukan kebutuhan yang secara eksplisit tertulis pada tabel KF laporan KP.

---

## 3. Tujuan Prototype dan Indikator Keberhasilan

### 3.1 Tujuan prototype

Prototype bertujuan menguji apakah rancangan UI/UX dan app flow BI SADAR dapat dipahami dan dijalankan oleh dua kelompok pengguna. Prototype juga perlu memperlihatkan perilaku yang dapat diamati untuk alur utama tanpa mensimulasikan infrastruktur produksi.

### 3.2 Indikator keberhasilan

| Area | Kriteria penerimaan prototype |
|---|---|
| Login demo | Pengguna dapat memilih Admin atau Pengguna Biasa dan masuk ke dashboard role terkait. |
| Hak akses | Menu dan tindakan menyesuaikan role aktif. Pengguna tidak dapat membuka tindakan Admin melalui navigasi atau URL/route langsung. |
| Navigasi | Seluruh menu utama, breadcrumb/back action, dan tautan ant halaman yang ditampilkan dapat digunakan. |
| Daftar aset | Pencarian dan filter bekerja berdasarkan nama/judul, nomor inventaris, lokasi, dan status aset. |
| QR Code | Kamera dapat digunakan pada browser/perangkat yang mendukung dan memperoleh izin; input manual tersedia sebagai fallback. QR yang dikenal membuka detail aset yang sesuai. |
| Validasi aset | Nomor inventaris dan QR Code duplikat ditolak sebelum mock state berubah. |
| Laporan kerusakan | Pengguna dapat membuat laporan dengan aset, tingkat kerusakan, keterangan, dan foto wajib. |
| Laporan Saya | Pengguna hanya melihat laporan yang dikirim dari akun demo yang sedang aktif, termasuk timeline. |
| Tindak lanjut | Admin dapat memperbarui status dan catatan. Perubahan ditampilkan pada timeline dan notifikasi pelapor. |
| Temuan Internal | Admin dapat membuat temuan dengan foto wajib serta memilih tindakan lanjutan yang tersedia. |
| Maintenance | Admin dapat membuat jadwal, memperbarui pekerjaan, menyelesaikan pekerjaan, dan melihat riwayat. Overdue dihitung dari tanggal dan status. |
| Notifikasi | Notifikasi in-app muncul sesuai pemicu dan dapat ditandai dibaca. Klik notifikasi membuka halaman terkait. |
| PDF | Admin dapat memilih jenis dokumen, menerapkan filter, melihat preview, dan mengunduh/cetak hasil simulasi. |
| Konsistensi data | Dashboard, daftar, detail, laporan, notifikasi, dan PDF membaca sumber mock state yang sama. |
| Persistensi | Refresh mengembalikan aplikasi ke fixture awal dan login kembali ke kondisi awal. Tidak ada penyimpanan persisten. |
| Responsif | Alur pencarian, scan, pelaporan, dan tindak lanjut dapat digunakan pada desktop dan smartphone. |
| Usability | Tugas utama dapat diselesaikan peserta tanpa bantuan yang tidak direncanakan; masalah penggunaan dicatat dan diperbaiki pada iterasi berikutnya. |

Target angka usability seperti persentase keberhasilan tugas, batas waktu penyelesaian, atau skor SUS: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**. Jangan menyatakan target kuantitatif telah disepakati sebelum ditentukan bersama peserta/pembimbing.

---

## 4. Pengguna dan Hak Akses

BI SADAR memiliki dua role prototype.

### 4.1 Admin Logistik

Admin mengelola data aset, memeriksa laporan pengguna, mencatat temuan internal, mengelola maintenance, memantau notifikasi, dan mengekspor dokumen.

### 4.2 Pengguna Biasa/Pegawai

Pengguna Biasa mencari dan melihat informasi aset, memindai QR Code, mengirim laporan kerusakan, memantau laporan yang dikirimnya sendiri, dan menerima notifikasi perkembangan.

### 4.3 Matriks hak akses

| Modul / tindakan | Admin | Pengguna Biasa |
|---|:---:|:---:|
| Login demo / logout | Ya | Ya |
| Dashboard sesuai role | Ya | Ya |
| Melihat daftar dan detail aset | Ya | Ya |
| Mencari dan memfilter aset | Ya | Ya |
| Scan QR Code / input manual | Ya | Ya |
| Tambah aset | Ya | Tidak |
| Edit aset | Ya | Tidak |
| Nonaktifkan aset | Ya | Tidak |
| Melihat aset Nonaktif | Ya | Ya, melalui filter/QR dan sesuai perilaku tampilan baca-saja |
| Membuat Laporan Kerusakan | Tidak | Ya |
| Melihat semua Laporan Kerusakan | Ya | Tidak |
| Melihat Laporan Saya | Tidak relevan | Ya |
| Mengubah status dan catatan laporan | Ya | Tidak |
| Membuat Temuan Internal | Ya | Tidak |
| Melihat Temuan Internal | Ya | Tidak |
| Mengelola maintenance | Ya | Tidak |
| Melihat riwayat maintenance pada detail aset | Ya | Ya |
| Melihat notifikasi Admin | Ya | Tidak |
| Melihat notifikasi pribadi | Tidak relevan | Ya |
| Mengekspor PDF | Ya | Tidak |

Tindakan yang tidak boleh dilakukan role aktif harus disembunyikan dari navigasi dan tetap dilindungi pada route/handler. Jangan hanya mengandalkan tombol yang disembunyikan.

### 4.4 Login prototype

- Sediakan satu halaman login dengan identitas BI SADAR.
- Pengguna memilih role demo: Admin atau Pengguna Biasa.
- Setelah memilih role dan menekan tombol masuk, aplikasi mengarahkan pengguna ke dashboard sesuai role.
- Tidak ada email/password sungguhan, autentikasi server, Microsoft SSO, hashing password, token, atau sesi backend.
- Identitas demo digunakan untuk menghubungkan pelapor, pembuat temuan, pembuat maintenance, dan penerima notifikasi.
- Sediakan logout dan pergantian role demo.
- Detail nama dan email akun demo: gunakan identitas fiktif; nilai final nama/email akun demo **[BELUM DIKONFIRMASI / PERLU INPUT USER]**.

---

## 5. Batasan Scope dan Aturan Teknis

### 5.1 Termasuk dalam scope

- UI seluruh halaman yang ditentukan dalam PRD.
- Navigasi SPA dan route berdasarkan role.
- Login simulasi dan role switching.
- Dashboard, daftar aset, detail aset, form tambah/edit aset.
- Pencarian dan filter daftar aset.
- QR scanner kamera untuk QR Code dan input manual fallback.
- Form Laporan Kerusakan, daftar laporan Admin, Laporan Saya, detail dan timeline laporan.
- Form serta daftar Temuan Internal.
- Jadwal, detail, update pekerjaan, dan riwayat maintenance.
- Notification center in-app dengan status dibaca/belum dibaca.
- Pemilihan jenis dan filter PDF, preview, unduh/cetak client-side.
- Validasi form, modal konfirmasi, toast, empty state, loading/processing state, success state, dan error state.
- Simulasi perubahan status, mutasi aset, timeline, notifikasi, dan perhitungan overdue.
- Mock data dengan jumlah dan relasi yang ditentukan.
- Layout desktop dan smartphone.

### 5.2 Tidak termasuk dalam scope

- Backend, server, REST/GraphQL API, database, SQLite, atau integrasi sistem internal Bank Indonesia.
- Microsoft SSO atau autentikasi produksi.
- Penyimpanan permanen ke `localStorage`, `sessionStorage`, `IndexedDB`, `SharedPreferences`, file lokal aplikasi, atau database.
- Sinkronisasi antarperangkat dan multi-user real-time.
- Push notification sistem operasi/browser, email, WhatsApp, atau SMS.
- Pengiriman laporan sungguhan kepada tim operasional.
- Integrasi perangkat/layanan internal Bank Indonesia.
- Manajemen akun produksi dan pengubahan password.
- Modul penugasan teknisi/PIC.
- Master data ruangan.
- Klaim bahwa PDF prototype merupakan dokumen resmi yang diterbitkan KPwBI Cirebon.
- Audit trail server dan keamanan produksi.

### 5.3 Aturan reset dan simulasi

1. Semua fixture dimuat ke state in-memory saat aplikasi dimulai.
2. Semua perubahan selama sesi hanya memutasi state frontend.
3. Browser refresh harus mengembalikan fixture awal dan status login ke kondisi awal.
4. Tidak boleh menggunakan `localStorage`, `sessionStorage`, IndexedDB, cookie untuk persistensi aplikasi, atau database lokal.
5. File foto yang dipilih hanya digunakan untuk preview selama sesi. File tidak diunggah ke server dan tidak dipersistenkan.
6. Pesan sukses harus menyebut simulasi, misalnya “Laporan berhasil dibuat dalam sesi prototype”, bukan “Data berhasil tersimpan di server”.
7. Perubahan yang dilakukan melalui satu modul harus tercermin pada modul lain selama sesi yang sama.
8. Perhitungan tanggal maintenance dijalankan sebagai simulasi frontend ketika aplikasi dimuat atau ketika data maintenance berubah; tidak ada background worker atau scheduler server.

### 5.4 Audit repository dan tech stack

Repository yang diberikan: `https://github.com/rhmnnbl26/BI-SADAR`.

Pemeriksaan GitHub pada 1 Desember 2026 menunjukkan repository publik tersedia dengan default branch `main`, tetapi ukuran repository 0 KB, tidak memiliki isi direktori yang dapat diambil, dan daftar branch kosong. Karena itu, belum ada source code, `package.json`, struktur folder, atau komponen yang dapat diaudit. Stack berikut merupakan **stack target yang dideklarasikan pemilik produk**, bukan hasil verifikasi dari repository.

| Komponen | Stack target |
|---|---|
| UI framework | React 18.3.1 (`react`, `react-dom`) |
| Bahasa | TypeScript 5.7.2 |
| Build tool | Vite 6.0.7 |
| Plugin | `@vitejs/plugin-react` 4.3.4 |
| Styling | Tailwind CSS 3.4.17 |
| CSS tooling | PostCSS 8.4.49, Autoprefixer 10.4.20 |
| Utility class | `clsx` 2.1.1, `tailwind-merge` 2.5.5 |
| Ikon | `lucide-react` 1.16.0 |
| Global state | React Context API (`AppContext`) |
| Mock data | Fixture TypeScript terpisah, misalnya `mockData.ts` |

Versi dependency perlu divalidasi saat scaffold dibuat karena repository belum berisi manifest. Jangan mengklaim versi terpasang sebelum `package.json` dibuat dan diperiksa.

### 5.5 Aturan arsitektur implementasi

- Pisahkan domain model/types, mock fixtures, state/context, fungsi simulasi, komponen UI, dan halaman.
- Gunakan satu sumber state untuk data aset, laporan, temuan, maintenance, dan notifikasi.
- Buat fungsi bisnis murni/helper untuk validasi nomor inventaris dan QR Code, penghitungan status overdue, filter, pembentukan timeline, dan penyusunan data PDF.
- Jangan menaruh seluruh fixture dan seluruh logika pada satu komponen halaman.
- Jangan membuat package/library QR scanner atau PDF berdasarkan tebakan sebelum scaffold dan kompatibilitas browser diperiksa. Pilihan library implementasi: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**; AI implementer harus menyajikan opsi dan alasan sebelum menambah dependency khusus.
- Jangan menambahkan state management pihak ketiga tanpa kebutuhan dan persetujuan.
- Jangan mengubah stack target tanpa alasan teknis yang dijelaskan.

---

## 6. Arsitektur Informasi dan Navigasi

Menu disusun berdasarkan pekerjaan pengguna, bukan satu menu untuk setiap KF.

### 6.1 Navigasi Pengguna Biasa

| Grup | Halaman | Fungsi |
|---|---|---|
| Ringkasan | Dashboard | Ringkasan laporan pribadi, pembaruan terakhir, dan pintasan mencari/memindai aset. |
| Aset | Daftar Aset | Mencari dan memfilter aset. |
| Aset | Scan QR Code | Membuka detail aset berdasarkan hasil scan atau input manual. |
| Aset | Detail Aset | Melihat identitas, lokasi, status, foto, dan riwayat maintenance. |
| Pelaporan | Laporan Saya | Melihat laporan yang dikirim oleh akun aktif. |
| Pelaporan | Detail Laporan | Melihat status, catatan Admin, dan timeline. |
| Pemberitahuan | Notifikasi | Melihat pemberitahuan perubahan laporan. |

### 6.2 Navigasi Admin

| Grup | Halaman | Fungsi |
|---|---|---|
| Ringkasan | Dashboard | KPI aset, laporan yang membutuhkan tindak lanjut, maintenance, dan notifikasi. |
| Aset | Daftar Aset | Mencari, memfilter, melihat, mengedit, menambah, dan menonaktifkan aset. |
| Aset | Tambah/Edit Aset | Mengelola identitas, lokasi, status, foto, dan keterangan aset. |
| Pelaporan | Laporan Kerusakan | Melihat semua laporan yang dikirim pengguna. |
| Pelaporan | Detail Laporan | Memeriksa bukti, memperbarui status, dan mengisi catatan. |
| Pelaporan | Temuan Internal | Melihat dan menambah catatan temuan Admin. |
| Pelaporan | Detail Temuan | Melihat temuan serta tindakan yang telah dicatat. |
| Maintenance | Jadwal & Daftar Maintenance | Melihat dan mengelola pekerjaan maintenance. |
| Maintenance | Detail Maintenance | Melihat jadwal, status, tanggal aktual, keterangan, dan hasil pekerjaan. |
| Pemberitahuan | Notifikasi | Melihat laporan baru dan pengingat maintenance. |
| Dokumen | Ekspor PDF | Memilih tipe dokumen, filter, preview, unduh, atau cetak. |

### 6.3 Global App Flow

```mermaid
flowchart TD
    A([Buka BI SADAR]) --> B[Login Demo]
    B --> C{Role yang dipilih}
    C -->|Pengguna Biasa| U[Dashboard Pengguna]
    C -->|Admin| AD[Dashboard Admin]

    U --> U1[Daftar Aset / Scan QR]
    U1 --> U2[Detail Aset]
    U2 --> U3[Form Laporan Kerusakan]
    U3 --> U4[Konfirmasi Laporan]
    U4 --> U5[Laporan Saya / Timeline]
    U --> U6[Notifikasi Pengguna]
    U6 --> U5

    AD --> A1[Manajemen Aset]
    AD --> A2[Laporan Kerusakan]
    AD --> A3[Temuan Internal]
    AD --> A4[Maintenance]
    AD --> A5[Notifikasi Admin]
    AD --> A6[Ekspor PDF]

    A1 --> U2
    A2 --> A7[Detail Laporan / Catatan Admin]
    A7 --> A5
    A3 --> A8[Catat Tindakan / Buat Maintenance]
    A4 --> A9[Update Pekerjaan / Riwayat]
```

### 6.4 Alur utama Pengguna Biasa

```text
Login Demo sebagai Pengguna Biasa
  -> Dashboard Pengguna
      -> Cari Aset / Daftar Aset
          -> Filter atau pencarian
          -> Detail Aset
              -> Lapor Kerusakan
                  -> Tingkat Kerusakan
                  -> Keterangan
                  -> Foto wajib
                  -> Kirim
                  -> Konfirmasi berhasil
      -> Scan QR
          -> Kamera atau input manual
          -> Detail Aset
      -> Laporan Saya
          -> Daftar laporan milik akun aktif
          -> Detail laporan
          -> Timeline dan catatan Admin
      -> Notifikasi
          -> Buka detail laporan terkait
```

### 6.5 Alur utama Admin

```text
Login Demo sebagai Admin
  -> Dashboard Admin
      -> Manajemen Aset
          -> Daftar / Search / Filter
          -> Tambah Aset
          -> Edit Aset
          -> Nonaktifkan Aset
          -> Detail Aset
      -> Laporan Kerusakan
          -> Daftar laporan
          -> Detail laporan
          -> Ubah status + catatan wajib
          -> Notifikasi kepada pelapor
      -> Temuan Internal
          -> Tambah temuan + foto wajib
          -> Simpan temuan
          -> Pilih tindakan:
              -> Perbarui status aset
              -> Buat jadwal maintenance
              -> Catat penanganan langsung
      -> Maintenance
          -> Jadwal
          -> Dalam Proses
          -> Selesai / Riwayat
      -> Notifikasi
      -> Ekspor PDF
```

---

## 7. Spesifikasi Halaman

### 7.1 Login Demo

- Menampilkan identitas BI SADAR.
- Menampilkan dua pilihan role: Admin dan Pengguna Biasa.
- Tombol masuk menjalankan simulasi login dan mengarahkan ke dashboard role yang dipilih.
- Menyediakan penjelasan bahwa login hanya untuk prototype.
- Tidak meminta password atau menghubungi Microsoft.
- Logout mengembalikan pengguna ke halaman login.
- Refresh mengembalikan aplikasi ke halaman login.

### 7.2 Dashboard Admin

Informasi yang wajib didukung laporan KP:
- Total aset.
- Jumlah aset berstatus Baik.
- Jumlah aset berstatus Rusak.

Widget operasional tambahan yang disarankan dari kebutuhan alur:
- Laporan Baru dan Dalam Penanganan.
- Maintenance yang Terjadwal, Dalam Proses, atau Terlambat.
- Temuan Internal terbaru.
- Notifikasi terbaru.
- Pintasan tambah aset, lihat laporan, tambah temuan, dan maintenance.

Semua angka dan daftar harus dihitung dari state yang sama dengan halaman modul. Jangan menulis angka dashboard sebagai hardcode terpisah.

KPI tambahan selain total/Baik/Rusak merupakan ringkasan operasional prototype. Definisi penghitungan harus mengikuti record status yang tampil.

### 7.3 Dashboard Pengguna Biasa

- Menampilkan pintasan Cari Aset dan Scan QR.
- Menampilkan ringkasan Laporan Saya menurut status Baru, Dalam Penanganan, Selesai, dan Ditolak.
- Menampilkan pembaruan laporan terbaru.
- Menampilkan notifikasi yang belum dibaca.
- Tidak menampilkan data laporan milik pegawai lain atau KPI pengelolaan Admin.

### 7.4 Daftar Aset

Kolom/kartu utama:
1. Foto thumbnail.
2. Nama aset.
3. Nomor inventaris.
4. Lokasi: Gedung Kantor/Rumah Dinas, lantai bila relevan, dan ruangan.
5. Status aset.
6. Indikator maintenance yang relevan, apabila aset memiliki jadwal/pekerjaan aktif.

Perilaku:
- Pencarian berdasarkan nama/judul dan nomor inventaris.
- Filter lokasi, lantai ketika Gedung Kantor dipilih, serta status aset.
- Aset Nonaktif tidak muncul pada daftar aktif secara default.
- Sediakan filter untuk menampilkan aset Nonaktif.
- Klik aset membuka Detail Aset.
- Admin melihat tombol tambah/edit/nonaktifkan sesuai hak akses.
- Pengguna Biasa hanya melihat informasi dan tindakan yang diizinkan.
- Pencarian barcode sebagai teks pada katalog: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**. Pemindaian QR tetap merupakan alur terpisah.

### 7.5 Detail Aset

Menampilkan:
- Foto aset.
- Nama aset.
- Nomor inventaris.
- QR Code value sebagai informasi identitas (tidak harus ditampilkan penuh jika tidak membantu pengguna; keputusan tampilan **[BELUM DIKONFIRMASI / PERLU INPUT USER]**).
- Jenis lokasi, lantai jika ada, dan nama ruangan.
- Status aset: Baik, Rusak, Pemeliharaan, atau Nonaktif.
- Keterangan aset jika tersedia.
- Riwayat maintenance terkait.
- Riwayat laporan/temuan yang boleh dilihat berdasarkan role.

Tindakan:
- Pengguna Biasa: tombol Lapor Kerusakan hanya muncul/aktif bila aset tidak Nonaktif.
- Admin: Edit Aset, ubah status, tambah Temuan Internal, dan akses maintenance.
- Aset Nonaktif tetap dapat dibuka melalui QR atau filter, tetapi form laporan baru tidak tersedia.

### 7.6 Form Tambah/Edit Aset

Field:

| Field | Ketentuan |
|---|---|
| Nomor inventaris | Wajib, unik. |
| Nama aset | Wajib. |
| Nilai QR Code | Wajib, unik. Dapat diketik; dukungan scan untuk mengisi field adalah **[BELUM DIKONFIRMASI / PERLU INPUT USER]**. |
| Jenis lokasi | Wajib: Gedung Kantor atau Rumah Dinas. |
| Lantai | Wajib ketika lokasi Gedung Kantor; pilihan Basement, Lantai 1, Lantai 2, Lantai 3. Tidak digunakan untuk Rumah Dinas. |
| Nama ruangan | Wajib, input teks bebas. |
| Status aset | Wajib: Baik, Rusak, Pemeliharaan, Nonaktif. |
| Foto aset | Wajib berdasarkan keputusan bahwa field selain keterangan wajib. Format/ukuran maksimum foto aset: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**. |
| Keterangan | Opsional. |

Riwayat maintenance tidak diinput manual pada form tambah/edit aset. Riwayat dibentuk dari record maintenance yang terkait dengan aset dan ditampilkan pada Detail Aset. Hal ini menjaga satu sumber data riwayat maintenance serta mencegah Admin mengetik ulang histori secara terpisah.

Validasi identitas:
- Nomor inventaris harus unik.
- Nilai QR Code harus unik.
- Untuk QR Code, normalisasi menghapus spasi awal/akhir dan perbandingan tidak membedakan huruf besar/kecil.
- Pada edit, nilai identitas milik record yang sedang diedit tetap boleh digunakan.
- Jika duplikat, tampilkan error di dekat field terkait dan cegah penyimpanan.
- Jangan mengubah mock state jika validasi gagal.

Penonaktifan:
- Tidak menghapus record secara permanen.
- Mengubah `status_aset` menjadi Nonaktif.
- Memerlukan dialog konfirmasi.
- Aset tetap tersedia untuk detail dan histori.
- Status/riwayat sebelumnya harus tetap dapat ditelusuri melalui data aktivitas/perubahan jika implementasi menyediakan riwayat status. Struktur histori status aset yang lengkap: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**.

### 7.7 QR Scanner

- Hanya membaca QR Code, bukan barcode linear 1D.
- Pada browser/perangkat yang memberikan akses kamera, pengguna dapat memulai scan.
- Minta izin kamera melalui browser dan sediakan penjelasan bila akses ditolak.
- Setelah QR terbaca, hentikan pemrosesan scan agar satu kode tidak memicu navigasi berulang.
- Jika kode ditemukan, arahkan ke Detail Aset.
- Jika tidak ditemukan, tampilkan pesan dan opsi scan ulang atau input manual.
- Input manual menerima nilai QR Code dan menjalankan pencarian yang sama.
- Sediakan contoh kode cepat dari fixture untuk demonstrasi.
- Pada desktop tanpa kamera/izin, input manual harus tetap dapat digunakan.
- Library scanner belum ditentukan karena repository kosong. Jangan menambah dependency tanpa memeriksa kompatibilitas dan mencatat pilihannya.

### 7.8 Form Laporan Kerusakan — Pengguna Biasa

Form dapat dibuka dari Detail Aset.

Field:
- Aset terkait (diisi dari aset yang dipilih; dapat ditampilkan read-only pada form).
- Tingkat kerusakan: Ringan, Sedang, Berat.
- Keterangan kerusakan: wajib, 10–500 karakter.
- Foto bukti: wajib, JPEG/PNG/WebP, maksimal 5 MB.
- Identitas pelapor: otomatis dari akun demo aktif.
- Tanggal laporan: dibuat oleh simulasi pada saat submit.

Perilaku:
- Aset Nonaktif tidak dapat dilaporkan.
- Submit menampilkan validasi per field.
- Jika valid, buat record laporan dengan status Baru.
- Buat notifikasi kepada Admin.
- Buat entri awal timeline.
- Tampilkan konfirmasi simulasi berhasil dan arahkan ke Detail Laporan atau Laporan Saya.
- Form yang gagal validasi tidak membuat laporan/notifikasi dan tidak mengubah state.

### 7.9 Daftar Laporan Kerusakan — Admin

Menampilkan semua laporan dari Pengguna Biasa.

Kolom yang disarankan:
- Nomor laporan.
- Tanggal laporan.
- Nama aset dan nomor inventaris.
- Pelapor.
- Tingkat kerusakan.
- Status laporan.
- Waktu pembaruan terakhir.

Filter:
- Status laporan.
- Tingkat kerusakan.
- Rentang tanggal.
- Aset/nomor inventaris.

Pilih baris/kartu untuk membuka Detail Laporan.

### 7.10 Detail Laporan dan Tindak Lanjut — Admin

Menampilkan:
- Nomor laporan dan tanggal.
- Data aset yang terkait.
- Identitas pelapor.
- Tingkat kerusakan.
- Keterangan dan foto bukti.
- Status saat ini.
- Timeline semua pembaruan.

Tindakan Admin:
- Mengubah status menjadi Dalam Penanganan, Selesai, atau Ditolak sesuai aturan transisi.
- Setiap perubahan status wajib disertai catatan.
- Ketika memilih Ditolak, alasan penolakan wajib dicatat.
- Catatan dan perubahan status ditambahkan sebagai record baru di timeline; histori lama tidak ditimpa.
- Perubahan membuat notifikasi in-app kepada pelapor.
- Admin dapat membuka Detail Aset terkait.
- Jika status aset perlu diubah, Admin melakukan pembaruan melalui fungsi pengelolaan aset; status aset tidak berubah otomatis hanya karena status laporan berubah.

Aturan transisi:
- Baru → Dalam Penanganan.
- Baru → Ditolak.
- Dalam Penanganan → Selesai.
- Dalam Penanganan → Ditolak.
- Selesai dan Ditolak merupakan status akhir pada prototype. Reopen laporan: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**.

### 7.11 Laporan Saya — Pengguna Biasa

- Hanya menampilkan laporan yang `reporter_id`-nya sama dengan akun demo aktif.
- Menampilkan nomor laporan, aset, tanggal, tingkat kerusakan, status, dan pembaruan terakhir.
- Filter status laporan dan pencarian aset/nomor laporan.
- Klik record membuka Detail Laporan.

### 7.12 Detail Laporan — Pengguna Biasa

- Menampilkan detail yang dikirim pengguna.
- Menampilkan status terkini.
- Menampilkan semua catatan tindak lanjut dan perubahan status secara kronologis.
- Tidak menampilkan field edit Admin.
- Tidak menampilkan laporan milik pegawai lain.

### 7.13 Temuan Internal — Admin

Daftar Temuan Internal menampilkan:
- Nomor temuan.
- Tanggal pencatatan.
- Aset dan nomor inventaris.
- Tingkat kerusakan.
- Ringkasan temuan.
- Tindakan yang sudah dicatat, bila ada.

Form Temuan Internal:
- Aset terkait (wajib).
- Tingkat kerusakan: Ringan, Sedang, Berat.
- Deskripsi temuan (wajib; batas karakter: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**).
- Foto bukti wajib (format dan ukuran: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**).
- Tanggal pencatatan dibuat otomatis oleh simulasi.

Setelah menyimpan temuan, Admin dapat memilih salah satu tindakan:
1. Memperbarui status aset.
2. Membuat jadwal maintenance untuk aset tersebut.
3. Mencatat penanganan langsung.

Temuan Internal tidak membuat notifikasi kepada Admin sendiri. Catatan temuan dan tindakan harus dapat dilihat kembali pada Detail Aset/Detail Temuan sesuai role.

### 7.14 Maintenance — Admin

Daftar maintenance menampilkan:
- Nomor maintenance.
- Aset terkait.
- Jenis pekerjaan.
- Tanggal rencana.
- Status pekerjaan.
- Tanggal aktual bila sudah dilaksanakan.

Form maintenance memuat:
- Aset terkait (wajib).
- Jenis pekerjaan (field wajib; opsi nilai atau penggunaan teks bebas: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**).
- Tanggal rencana (wajib).
- Keterangan pekerjaan.
- Status pekerjaan.
- Tanggal aktual ketika pekerjaan dilaksanakan/diselesaikan.
- Hasil maintenance ketika pekerjaan selesai.
- Tidak ada field PIC teknisi.

Status pekerjaan:
- Terjadwal.
- Dalam Proses.
- Selesai.
- Terlambat (hasil kalkulasi, bukan pilihan bebas jika tanggal rencana sudah lewat dan pekerjaan belum selesai).

Aturan:
- Jika tanggal rencana telah terlewati dan status belum Selesai, tampilkan status Terlambat.
- Ketika status menjadi Selesai, tanggal aktual dan hasil maintenance wajib tersedia.
- Penyelesaian maintenance tidak otomatis mengubah `status_aset`; Admin menentukan status aset secara manual.
- Riwayat maintenance tampil pada Detail Aset.
- Satu aset dapat memiliki lebih dari satu record maintenance.

### 7.15 Notifikasi

Jenis notifikasi:

| Jenis | Penerima | Pemicu |
|---|---|---|
| Laporan baru | Admin | Pengguna mengirim Laporan Kerusakan. |
| Pembaruan laporan | Pengguna pelapor | Admin mengubah status atau menambahkan catatan tindak lanjut. |
| Maintenance mendekat | Admin | Jadwal masuk rentang tujuh hari ke depan dan belum selesai. |

Ketentuan:
- Notifikasi duplikasi QR tidak masuk notification center; tampil sebagai error langsung di form.
- Notifikasi mempunyai status dibaca/belum dibaca.
- Klik notifikasi membuka halaman objek terkait.
- Tidak ada push notification perangkat/browser.
- Pengingat maintenance dibuat satu kali per record selama sesi prototype ketika masuk jendela tujuh hari. Setelah refresh, fixture dan state deduplikasi kembali ke kondisi awal; perilaku ini harus dinyatakan sebagai batasan simulasi.
- Fitur Tandai Semua Dibaca: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**. Tindakan tandai satu notifikasi dibaca harus tersedia.

### 7.16 Ekspor PDF — Admin

Tiga jenis dokumen:
1. Rekapitulasi Data Aset.
2. Rekapitulasi Laporan Kerusakan, yang juga memuat Temuan Internal dan memiliki kolom/label sumber pencatatan.
3. Rekapitulasi Jadwal dan Riwayat Maintenance.

Alur:
- Admin memilih jenis dokumen.
- Admin mengatur filter yang tersedia untuk jenis dokumen.
- Sistem menampilkan ringkasan kriteria dan jumlah record yang akan dimasukkan.
- Admin membuka preview.
- Admin dapat mengunduh atau mencetak dokumen.

Aturan:
- Data PDF berasal dari mock state yang sama dengan halaman terkait.
- PDF mengikuti filter aktif pada proses ekspor.
- Preview dan hasil unduh harus konsisten.
- Gunakan data dummy dan label yang jelas seperti “SIMULASI / PROTOTYPE”.
- Jangan membuat logo resmi, kop surat resmi, nomor surat, tanda tangan pejabat, atau mengesankan dokumen telah diterbitkan BI apabila aset/template resmi belum disediakan.
- Palet warna dapat menggunakan referensi visual PRD Flutter, tetapi identitas resmi hanya boleh dipakai sesuai aset yang diizinkan.
- Library client-side PDF belum dipilih karena repository kosong: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**.

---

## 8. Aturan Bisnis Final

### 8.1 Identitas aset

- Setiap record aset mempunyai ID internal prototype, nomor inventaris, dan nilai QR Code.
- Nomor inventaris dan nilai QR Code adalah dua nilai yang berbeda.
- Keduanya wajib diisi dan wajib unik.
- QR Code adalah satu-satunya jenis kode yang dibaca scanner.
- Nilai QR Code dinormalisasi dengan trim spasi awal/akhir dan perbandingan case-insensitive.
- Ketika edit, aset boleh mempertahankan nomor inventaris dan QR Code miliknya sendiri.

Aturan normalisasi case/spasi untuk nomor inventaris belum dikonfirmasi; jangan menerapkan aturan yang sama secara otomatis tanpa keputusan. Unique check tetap wajib.

### 8.2 Lokasi aset

- Jenis lokasi wajib dipilih: Gedung Kantor atau Rumah Dinas.
- Untuk Gedung Kantor, lantai wajib dipilih dari Basement, Lantai 1, Lantai 2, atau Lantai 3.
- Untuk Rumah Dinas, field lantai tidak digunakan.
- Nama/ID ruangan adalah input teks bebas untuk kedua jenis lokasi.
- Tidak ada master data ruangan pada prototype.

### 8.3 Status aset dan penonaktifan

Status aset yang digunakan tepat empat nilai:
- Baik.
- Rusak.
- Pemeliharaan.
- Nonaktif.

Status aset diperbarui secara manual oleh Admin. Status laporan dan status maintenance tidak secara otomatis mengubah status aset.

Penonaktifan aset menggunakan soft-delete: record tidak dihapus secara fisik dari state. Aset Nonaktif disembunyikan dari daftar aktif secara default, tetapi dapat ditemukan melalui filter dan detail QR. Laporan kerusakan baru tidak dapat dibuat untuk aset Nonaktif.

Makna operasional rinci dari status Baik/Rusak/Pemeliharaan/Nonaktif di luar definisi ringkas ini dapat membutuhkan validasi pemilik proses: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**.

### 8.4 Laporan kerusakan

- Hanya Pengguna Biasa yang mengirim laporan.
- Satu laporan terkait satu aset.
- Laporan wajib memiliki tingkat kerusakan, keterangan, dan foto bukti.
- Tingkat kerusakan: Ringan, Sedang, Berat.
- Keterangan 10–500 karakter.
- Foto JPEG/PNG/WebP maksimal 5 MB.
- Identitas pelapor berasal dari role/account demo aktif.
- Status awal Baru.
- Status yang tersedia: Baru, Dalam Penanganan, Selesai, Ditolak.
- Setiap perubahan status memerlukan catatan Admin. Penolakan membutuhkan alasan.
- Timeline menggunakan record terpisah dan bersifat kronologis.
- Pengguna hanya dapat melihat laporan miliknya sendiri.
- Perubahan status/catatan memicu notifikasi kepada pelapor.

### 8.5 Temuan Internal

- Hanya Admin yang membuat Temuan Internal.
- Temuan terkait satu aset.
- Tingkat kerusakan: Ringan, Sedang, Berat.
- Deskripsi temuan wajib.
- Foto wajib.
- Temuan tidak memakai status laporan pengguna.
- Setelah menyimpan temuan, Admin dapat memperbarui status aset, membuat maintenance, atau mencatat penanganan langsung.
- Temuan tidak memicu notifikasi kepada Admin pembuat.
- Temuan masuk dalam rekap PDF kerusakan dengan label sumber “Temuan Internal”.

### 8.6 Maintenance

- Satu record maintenance terhubung dengan satu aset.
- Record dapat dibuat dari modul Maintenance atau sebagai tindak lanjut Temuan Internal.
- Jadwal dan riwayat maintenance merupakan record tersendiri.
- Status: Terjadwal, Dalam Proses, Selesai, atau Terlambat hasil kalkulasi.
- Pekerjaan yang melewati tanggal rencana dan belum selesai berstatus Terlambat.
- Saat Selesai, tanggal aktual dan hasil pekerjaan wajib dicatat.
- Tidak ada PIC teknisi.
- Status aset harus diperbarui manual oleh Admin setelah pemeriksaan hasil pekerjaan.

### 8.7 Notifikasi

- Notifikasi laporan baru dikirim ke Admin.
- Notifikasi perubahan laporan dikirim ke pelapor.
- Notifikasi maintenance dikirim ke Admin ketika jadwal masuk rentang tujuh hari ke depan.
- Notifikasi QR duplikat hanya error inline pada form.
- Notifikasi in-app mempunyai status dibaca/belum dibaca dan tautan ke halaman terkait.

### 8.8 Ekspor

- Hanya Admin yang dapat membuka modul ekspor.
- Jenis dokumen: Data Aset, Laporan Kerusakan (termasuk Temuan Internal), dan Maintenance.
- Preview tersedia sebelum unduh/cetak.
- Filter diterapkan sebelum preview dan menjadi sumber data dokumen.
- Dokumen bersifat simulasi, bukan arsip resmi.

---

## 9. Kebutuhan Mock Data

### 9.1 Jumlah fixture awal

| Kelompok data | Jumlah |
|---|---:|
| Pengguna demo | Minimal 2 (1 Admin, 1 Pengguna Biasa) |
| Aset | 20 |
| Laporan kerusakan | 8 |
| Temuan Internal | 5 |
| Record maintenance (jadwal dan riwayat) | 10 |
| Notifikasi | 8–10 |

Identitas pengguna demo harus fiktif. Jumlah fixture adalah target dataset prototype, bukan jumlah aset aktual KPwBI Cirebon.

### 9.2 Variasi uji fixture

Fixture harus cukup bervariasi agar seluruh perilaku dapat diuji, sekurang-kurangnya mencakup:
- Aset pada Gedung Kantor dan Rumah Dinas.
- Gedung Kantor dengan lantai Basement, 1, 2, dan 3.
- Nama ruangan yang bervariasi sebagai teks bebas.
- Keempat status aset: Baik, Rusak, Pemeliharaan, Nonaktif.
- Laporan dengan status Baru, Dalam Penanganan, Selesai, dan Ditolak.
- Laporan pada tingkat kerusakan Ringan, Sedang, dan Berat.
- Temuan Internal yang mencontohkan tindakan pembaruan status aset, pembuatan maintenance, dan penanganan langsung.
- Maintenance berstatus Terjadwal, Dalam Proses, Selesai, serta minimal satu kondisi Terlambat yang dihasilkan melalui perhitungan tanggal.
- Notifikasi laporan baru, pembaruan laporan, dan maintenance mendekat.
- Aset Nonaktif yang tetap mempunyai riwayat agar soft-delete dapat didemonstrasikan.

Distribusi persis setiap status dan tanggal fixture tidak dinyatakan sebagai data riil dan dapat disusun sebagai data demonstrasi untuk memastikan semua skenario teruji. Jangan menyatakan angka distribusi fixture sebagai statistik inventaris BI.

### 9.3 Konsistensi data

- Setiap `asset_id` pada laporan, temuan, dan maintenance harus mengacu pada record aset yang valid.
- `asset_code` dan `barcode_value` tidak boleh duplikat.
- `reporter_id` pada laporan harus mengacu pada Pengguna Biasa.
- `updated_by` pada report updates harus mengacu pada Admin demo.
- Notifikasi laporan hanya diterima role yang tepat.
- Notifikasi pembaruan laporan harus terhubung dengan laporan terkait dan penerima harus sama dengan pelapor.
- Satu aset dapat memiliki banyak laporan, temuan, dan maintenance records.
- Status laporan/maintenance tidak boleh dipakai untuk menimpa status aset secara otomatis.
- PDF harus membaca fixture/state yang sama, bukan memiliki dataset duplikat.

---

## 10. Model Data Logis Prototype

Model berikut adalah struktur data frontend yang disarankan, bukan skema database produksi. Tipe dan atribut tambahan harus tetap mengikuti kebutuhan simulasi yang disepakati.

```mermaid
erDiagram
    USERS ||--o{ DAMAGE_REPORTS : submits
    USERS ||--o{ REPORT_UPDATES : writes
    USERS ||--o{ INTERNAL_FINDINGS : records
    USERS ||--o{ MAINTENANCE_RECORDS : creates
    USERS ||--o{ NOTIFICATIONS : receives
    ASSETS ||--o{ DAMAGE_REPORTS : has
    ASSETS ||--o{ INTERNAL_FINDINGS : has
    ASSETS ||--o{ MAINTENANCE_RECORDS : has
    DAMAGE_REPORTS ||--o{ REPORT_UPDATES : history

    USERS {
      string id PK
      string display_name
      string email
      string role
    }
    ASSETS {
      string id PK
      string asset_code UK
      string asset_name
      string barcode_value UK
      string location_type
      string floor_name
      string room_name
      string status_aset
      string photo_ref
      string description
      string created_at
      string updated_at
    }
    DAMAGE_REPORTS {
      string id PK
      string asset_id FK
      string reporter_id FK
      string severity
      string description
      string photo_ref
      string status
      string reported_at
      string updated_at
    }
    REPORT_UPDATES {
      string id PK
      string report_id FK
      string updated_by FK
      string previous_status
      string new_status
      string admin_note
      string created_at
    }
    INTERNAL_FINDINGS {
      string id PK
      string asset_id FK
      string created_by FK
      string severity
      string description
      string photo_ref
      string action_type
      string action_note
      string maintenance_id
      string created_at
    }
    MAINTENANCE_RECORDS {
      string id PK
      string asset_id FK
      string maintenance_type
      string planned_date
      string actual_date
      string status
      string work_description
      string result_note
      string created_by FK
      string created_at
    }
    NOTIFICATIONS {
      string id PK
      string recipient_id FK
      string type
      string title
      string message
      string related_type
      string related_id
      boolean is_read
      string created_at
    }
```

### 10.1 Catatan model data

- `floor_name` nullable ketika `location_type = Rumah Dinas`.
- `room_name` berupa teks bebas, bukan foreign key.
- `asset_code` dan `barcode_value` sama-sama unik.
- `photo_ref` dapat berupa referensi asset gambar fixture atau file preview in-memory; tidak boleh menjadi penyimpanan permanen.
- `status_aset` hanya menerima empat nilai final.
- `INTERNAL_FINDINGS.action_type` merepresentasikan tindakan lanjutan yang dipilih Admin: update status aset, buat maintenance, atau penanganan langsung. Jika tindakan belum dilakukan, field tindakan dapat kosong sampai Admin memilihnya.
- Relasi `maintenance_id` pada temuan bersifat opsional dan hanya terisi jika temuan menghasilkan record maintenance.
- `REPORT_UPDATES` menyimpan catatan per perubahan agar histori tidak tertimpa.
- `NOTIFICATIONS.related_type` dan `related_id` mengarahkan notifikasi ke halaman objek terkait.
- Model ini tidak mengharuskan penyimpanan database; semua record merupakan objek/array TypeScript dalam state.

---

## 11. Acceptance Criteria dan Skenario Uji

1. **Login Admin:** memilih Admin membuka dashboard Admin dan menu Admin tersedia.
2. **Login Pengguna:** memilih Pengguna Biasa membuka dashboard Pengguna dan menu Admin tidak tersedia.
3. **Route guard:** Pengguna Biasa tidak dapat menjalankan fungsi Admin dengan memasukkan route langsung.
4. **Daftar aset:** search dan filter mengubah daftar yang ditampilkan; empty state muncul bila tidak ada hasil.
5. **Lokasi Gedung Kantor:** memilih Gedung Kantor menampilkan field lantai dan mewajibkan salah satu pilihan Basement/Lantai 1/Lantai 2/Lantai 3 serta nama ruangan.
6. **Lokasi Rumah Dinas:** memilih Rumah Dinas menghilangkan/nonaktifkan field lantai dan mewajibkan nama ruangan.
7. **Identitas unik:** penyimpanan aset ditolak jika nomor inventaris atau QR Code digunakan aset lain.
8. **Normalisasi QR:** QR dengan perbedaan kapital atau spasi awal/akhir terdeteksi sebagai duplikat.
9. **Edit identitas:** aset dapat disimpan tanpa mengubah QR/nomor inventaris miliknya sendiri.
10. **Penonaktifan:** Admin dapat menonaktifkan aset melalui konfirmasi; record tidak dihapus permanen.
11. **Aset Nonaktif:** tidak muncul pada daftar aktif default, dapat ditemukan melalui filter/QR, dan tidak dapat menerima laporan baru.
12. **QR kamera:** jika kamera dan izin tersedia, QR Code yang terbaca membuka Detail Aset.
13. **QR manual:** input manual dengan QR yang dikenal membuka Detail Aset; kode tidak dikenal memberi opsi mencoba lagi.
14. **Laporan form:** Pengguna wajib memilih tingkat kerusakan, mengisi keterangan 10–500 karakter, dan melampirkan foto maksimal 5 MB.
15. **Laporan berhasil:** submit valid membuat satu laporan status Baru dan notifikasi untuk Admin.
16. **Laporan gagal:** validasi gagal tidak menambah laporan atau notifikasi dan tidak mengubah aset.
17. **Laporan Saya:** Pengguna hanya melihat laporan dari akun demo aktif.
18. **Tindak lanjut:** Admin dapat mengubah Baru menjadi Dalam Penanganan atau Ditolak; Dalam Penanganan menjadi Selesai atau Ditolak.
19. **Catatan wajib:** setiap perubahan status memerlukan catatan; alasan penolakan wajib.
20. **Timeline:** seluruh pembaruan tetap tersimpan dalam state sebagai record terpisah dan tampil kronologis; pembaruan baru tidak menimpa catatan lama.
21. **Notifikasi pengguna:** perubahan laporan membuat notifikasi kepada pelapor yang tepat.
22. **Temuan Internal:** Admin dapat menyimpan temuan dengan aset, tingkat kerusakan, deskripsi, dan foto wajib.
23. **Tindakan Temuan:** setelah temuan disimpan, Admin dapat memilih update status aset, membuat maintenance, atau mencatat penanganan langsung.
24. **Temuan bukan laporan pengguna:** Temuan Internal tidak muncul dalam Laporan Saya dan tidak mengirim notifikasi kepada Admin pembuat.
25. **Maintenance:** Admin dapat membuat jadwal maintenance dan melihatnya pada daftar serta Detail Aset.
26. **Overdue:** maintenance yang melewati tanggal rencana dan belum selesai ditampilkan sebagai Terlambat.
27. **Maintenance selesai:** tanggal aktual dan hasil maintenance wajib; status aset tidak berubah otomatis.
28. **Status aset manual:** Admin dapat memilih satu dari Baik, Rusak, Pemeliharaan, Nonaktif; laporan/maintenance selesai tidak mengubahnya otomatis.
29. **Notifikasi maintenance:** jadwal dalam tujuh hari menghasilkan satu notifikasi in-app untuk Admin selama sesi.
30. **Tandai dibaca:** pengguna dapat menandai notifikasi individual sebagai dibaca; status visual berubah.
31. **PDF data aset:** Admin dapat memilih dokumen, menerapkan filter, preview, lalu mengunduh/mencetak.
32. **PDF kerusakan:** output mencakup Laporan Kerusakan dan Temuan Internal, dengan sumber pencatatan dibedakan.
33. **PDF maintenance:** output menampilkan jadwal dan riwayat sesuai filter.
34. **PDF konsisten:** data preview dan unduhan sesuai filter yang diterapkan.
35. **Responsif:** seluruh alur utama dapat digunakan pada desktop dan smartphone.
36. **Refresh reset:** setelah browser di-refresh, data kembali ke fixture awal dan pengguna kembali ke login.
37. **No persistent storage:** tidak ada penggunaan localStorage, sessionStorage, IndexedDB, SQLite, atau backend.
38. **No dead controls:** setiap tombol, menu, tab, filter, sort, dialog, dan action utama memiliki respons; fitur di luar scope harus disabled dan diberi keterangan.

---

## 12. Arahan UI/UX

### 12.1 Prinsip desain

- Berorientasi pada tugas, bukan dekorasi dashboard.
- Bahasa antarmuka menggunakan Bahasa Indonesia.
- Informasi aset mudah dipindai secara visual.
- Kondisi/status dibedakan melalui teks dan visual, tidak hanya warna.
- Foto aset ditampilkan sebagai thumbnail di daftar dan lebih besar di detail.
- Form dibagi dalam kelompok informasi yang jelas.
- Error diletakkan dekat field yang bermasalah dan menjelaskan cara memperbaiki input.
- Aksi berisiko seperti nonaktifkan aset atau menolak laporan memerlukan konfirmasi.
- Timeline laporan disusun kronologis dan mudah dibaca.
- Status laporan, status aset, dan status maintenance tidak boleh menggunakan label yang membingungkan atau saling menggantikan.
- Preview PDF menampilkan label “SIMULASI / PROTOTYPE”.

### 12.2 Palet warna referensi

Palet berikut berasal dari PRD Flutter BI SADAR v2.0 dan dapat digunakan sebagai referensi visual prototype. Pemakaian tidak berarti dokumen atau aplikasi sudah memperoleh pengesahan identitas visual resmi.

| Token | Warna | Penggunaan |
|---|---|---|
| Primary | `#009DFF` | Tombol utama, aksi, tab aktif. |
| Primary Variant | `#008CFF` | Hover, link, aksen. |
| Dark Accent | `#003F87` | Heading, kontras, elemen penting. |
| Surface Secondary | `#A7E3FF` | Surface sekunder dan highlight ringan. |
| Background | `#E9F8FF` | Latar halaman dan area pendukung. |
| Success | `#2ECC71` | Status berhasil/Baik. |
| Danger | `#E74C3C` | Rusak, error, penolakan. |
| Warning | `#F39C12` | Peringatan dan pekerjaan terlambat. |

### 12.3 Desktop

- Layout utama menggunakan sidebar yang konsisten.
- Header berisi judul halaman, role aktif, dan akses notifikasi/profil.
- Tabel digunakan untuk data yang cocok dibandingkan dalam banyak kolom.
- Detail dan form dapat menggunakan panel atau halaman khusus sesuai kompleksitas.
- Hindari dashboard berisi terlalu banyak grafik dekoratif.

### 12.4 Smartphone

- Navigasi harus ringkas dan mudah dijangkau.
- Form satu kolom.
- Tombol utama mudah ditemukan.
- Scanner kamera memakai area preview yang cukup besar.
- Tabel berubah menjadi card/list atau layout responsif yang tetap menampilkan informasi penting.
- Detail laporan dan timeline tidak boleh memerlukan horizontal scrolling.

---

## 13. Instruksi Implementasi Bertahap

### Tahap 0 — Repository dan fondasi proyek

- Repository GitHub saat audit masih kosong.
- Buat scaffold baru menggunakan stack target pada Bagian 5.4.
- Buat dan periksa `package.json`; jangan mengklaim versi terpasang sebelum dependensi diinstal.
- Buat struktur folder yang memisahkan types, fixtures, context, utilities/simulation, components, layouts, dan pages.
- Pastikan dev server dan build dasar berjalan sebelum membangun fitur.

### Tahap 1 — Design system dan shell aplikasi

- Tetapkan design tokens warna, tipografi, spacing, radius, border, dan elevation.
- Implementasikan layout desktop dan smartphone.
- Buat komponen dasar: button, input, select, textarea, badge, modal, dialog, toast, empty state, table/list, file uploader, dan notification item.
- Buat login demo, role switch, sidebar/header, route guard, dan logout.

### Tahap 2 — Master aset dan QR

- Buat model aset dan fixtures 20 aset.
- Implementasikan daftar, search, filter, detail, tambah/edit, dan penonaktifan.
- Implementasikan validasi unik nomor inventaris dan QR Code.
- Implementasikan lokasi Gedung Kantor/Rumah Dinas.
- Implementasikan QR scanner kamera serta input manual fallback setelah memilih library yang kompatibel.

### Tahap 3 — Laporan kerusakan dan temuan internal

- Implementasikan form Laporan Kerusakan untuk Pengguna Biasa.
- Implementasikan daftar dan detail laporan Admin.
- Implementasikan Laporan Saya dan timeline.
- Implementasikan perubahan status dan catatan Admin wajib.
- Implementasikan Temuan Internal Admin dengan foto wajib dan pilihan tindakan.
- Pastikan data laporan dan temuan terhubung dengan aset.

### Tahap 4 — Maintenance dan notifikasi

- Implementasikan fixtures maintenance.
- Implementasikan jadwal, update status, tanggal aktual, hasil, dan riwayat.
- Implementasikan kalkulasi overdue.
- Implementasikan notifikasi laporan baru, pembaruan laporan, dan maintenance mendekat.
- Implementasikan mark as read dan navigasi ke objek terkait.

### Tahap 5 — Dashboard dan PDF

- Hubungkan dashboard Admin/Pengguna dengan state yang sama.
- Implementasikan tiga jenis PDF.
- Implementasikan filter, preview, unduh, dan cetak.
- Pastikan preview dan output sesuai dengan state/filter.
- Gunakan label simulasi dan hindari identitas dokumen resmi palsu.

### Tahap 6 — QA dan usability

- Jalankan acceptance criteria pada Bagian 11.
- Periksa seluruh role, route, validasi, empty/error/success state, dan tindakan berisiko.
- Uji desktop dan smartphone.
- Periksa reset setelah refresh dan pastikan tidak ada persistent storage.
- Lakukan usability testing pada dua kelompok pengguna.
- Catat masalah, lakukan revisi, dan uji kembali.

---

## 14. Rencana Usability Testing

Laporan KP menyebut usability testing secara berkala dan membagi peserta berdasarkan role Admin dan Pengguna Biasa. PRD Flutter juga mengusulkan test task. Rencana berikut menjadi dasar penyusunan skenario uji prototype.

### 14.1 Kelompok peserta

- Admin: staf logistik atau peran yang mewakili tugas pengelolaan aset.
- Pengguna Biasa: pegawai di luar fungsi Admin Logistik.
- Identitas peserta dicatat menggunakan kode, kecuali terdapat izin untuk mencantumkan identitas.
- Jumlah peserta per iterasi mengikuti ketersediaan peserta dan persetujuan pembimbing: **[BELUM DIKONFIRMASI / PERLU INPUT USER]**.

### 14.2 Rencana iterasi

- Dua iterasi pengujian.
- Iterasi pertama digunakan untuk menemukan masalah penggunaan.
- Prototype direvisi berdasarkan temuan.
- Iterasi kedua memeriksa apakah revisi memperbaiki masalah.

### 14.3 Task Admin

1. Login sebagai Admin dan membaca ringkasan aset.
2. Membuka daftar aset melalui navigasi.
3. Mencari dan memfilter aset.
4. Menambahkan aset menggunakan nomor inventaris dan QR Code yang belum digunakan.
5. Mencoba menambahkan aset dengan identitas duplikat dan memahami pesan error.
6. Membuka laporan baru dan memperbarui status dengan catatan.
7. Membuat Temuan Internal dan memilih tindakan lanjutan.
8. Membuat jadwal maintenance dan melihat riwayatnya.
9. Mengekspor salah satu dokumen PDF menggunakan filter.

### 14.4 Task Pengguna Biasa

1. Login sebagai Pengguna Biasa.
2. Membuka daftar aset.
3. Mencari dan memfilter aset.
4. Memindai QR Code dan membuka detail aset.
5. Mengirim laporan kerusakan beserta foto.
6. Membuka Laporan Saya dan membaca timeline pembaruan.
7. Membuka notifikasi perkembangan laporan.

### 14.5 Evaluasi

Catat:
- Berhasil/gagal menyelesaikan tugas.
- Jalur navigasi yang ditempuh.
- Salah klik dan kebingungan yang terlihat.
- Waktu penyelesaian bila diukur.
- Komentar peserta.
- Masalah kecil, besar, dan kritikal.

Target numerik keberhasilan dan usability score belum ditetapkan. Jangan membuat klaim keberhasilan tanpa hasil pengujian aktual.

---

## 15. Daftar Keputusan yang Masih Belum Dikonfirmasi

Bagian ini menjaga agar detail yang belum didukung sumber atau keputusan pengguna tidak berubah menjadi asumsi tersembunyi.

| Topik | Status |
|---|---|
| Nama/email akun demo | [BELUM DIKONFIRMASI / PERLU INPUT USER] — gunakan data fiktif sampai diputuskan. |
| Opsi pencarian katalog menggunakan nilai QR sebagai teks | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Pengisian QR pada form aset melalui scan kamera atau ketik manual saja | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Format/ukuran maksimum foto aset | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Batas karakter deskripsi Temuan Internal | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Format/ukuran maksimum foto Temuan Internal | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Pilihan jenis pekerjaan maintenance atau teks bebas | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Definisi operasional rinci empat status aset | [BELUM DIKONFIRMASI / PERLU INPUT USER] — nilai yang sah sudah dikonfirmasi, tetapi aturan transisi operasional rinci belum. |
| Reopen laporan setelah Selesai/Ditolak | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Tandai semua notifikasi dibaca | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Riwayat perubahan status aset | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Library QR scanner dan PDF | [BELUM DIKONFIRMASI / PERLU INPUT USER] — tentukan setelah scaffold dan pemeriksaan kompatibilitas. |
| Target numerik usability | [BELUM DIKONFIRMASI / PERLU INPUT USER]. |
| Kop/identitas visual resmi PDF | [BELUM DIKONFIRMASI / PERLU INPUT USER] — hanya gunakan aset yang diizinkan. |

Implementasi dapat mengerjakan bagian yang sudah ditentukan tanpa mengisi keputusan di atas dengan asumsi. Untuk fitur yang terpengaruh langsung oleh keputusan yang belum ada, gunakan perilaku minimal yang aman atau tandai sebagai belum diaktifkan sampai keputusan dibuat.

---

## 16. Master Prompt untuk AI Pembangun

> Anda adalah Senior Frontend Engineer dan Product Designer yang mengimplementasikan **BI SADAR — Frontend Interactive Prototype** berdasarkan PRD ini.
>
> **Sumber kebenaran:** ikuti keputusan eksplisit pemilik produk pada PRD ini. Laporan KP menjadi sumber masalah dan KF-01 sampai KF-17. PRD Flutter v2.0 menjadi referensi tambahan, tetapi bagian yang bertentangan dengan keputusan terbaru harus mengikuti PRD ini. PRD Amora BnB hanya menjadi referensi pola dokumentasi dan arsitektur prototype, bukan sumber aturan bisnis.
>
> **Repository:** repository GitHub yang diberikan saat audit masih kosong. Buat scaffold baru setelah memeriksa status branch dan tidak mengasumsikan source code yang belum ada. Gunakan stack target React 18.3.1, TypeScript 5.7.2, Vite 6.0.7, Tailwind CSS 3.4.17, React Context API, Lucide React, clsx, dan tailwind-merge sebagaimana dicantumkan pada Bagian 5.4. Verifikasi versi aktual melalui package manifest setelah scaffold dibuat.
>
> **Scope tegas:** kerjakan frontend interactive prototype saja. Jangan membuat backend, API, koneksi SQLite, autentikasi server, Microsoft SSO, push notification, localStorage, sessionStorage, IndexedDB, atau penyimpanan persisten. Semua perubahan hanya boleh berlaku selama sesi dan harus kembali ke fixture awal setelah refresh.
>
> Pisahkan types/domain models, mock fixtures, AppContext, fungsi validasi dan simulasi, komponen UI, layout, dan halaman. Gunakan satu sumber state untuk aset, laporan, temuan internal, maintenance, dan notifikasi. Jangan menggandakan data yang sama pada setiap halaman.
>
> Terapkan dua role: Admin dan Pengguna Biasa. Pengguna Biasa dapat mencari/melihat aset, memindai QR, membuat laporan, melihat Laporan Saya, dan menerima notifikasi. Admin dapat mengelola aset, melihat dan menindaklanjuti laporan, membuat Temuan Internal, mengelola maintenance, melihat notifikasi, serta mengekspor PDF.
>
> Gunakan dua identitas aset yang berbeda dan sama-sama unik: nomor inventaris dan nilai QR Code. Scanner hanya membaca QR Code. Sediakan kamera dan input manual fallback. Untuk lokasi, Gedung Kantor memakai pilihan Basement/Lantai 1/Lantai 2/Lantai 3 dan input teks ruangan; Rumah Dinas hanya memakai input teks ruangan.
>
> Status aset hanya Baik, Rusak, Pemeliharaan, dan Nonaktif. Penonaktifan merupakan soft-delete. Aset Nonaktif disembunyikan dari daftar aktif default, tetap dapat dibuka dari QR/filter, tetapi tidak dapat menerima laporan kerusakan baru. Status aset tidak boleh berubah otomatis ketika laporan atau maintenance selesai.
>
> Pengguna Biasa membuat Laporan Kerusakan dengan tingkat Ringan/Sedang/Berat, keterangan 10–500 karakter, dan foto wajib JPEG/PNG/WebP maksimal 5 MB. Admin mengubah status Baru, Dalam Penanganan, Selesai, atau Ditolak. Setiap perubahan status wajib memiliki catatan; penolakan wajib mempunyai alasan. Simpan setiap pembaruan sebagai timeline entry baru dan kirim notifikasi in-app kepada pelapor.
>
> Admin membuat Temuan Internal dengan aset, tingkat kerusakan, deskripsi, dan foto wajib. Setelah disimpan, Admin dapat memperbarui status aset, membuat jadwal maintenance, atau mencatat penanganan langsung. Temuan Internal bukan Laporan Kerusakan pengguna dan tidak membuat notifikasi kepada Admin sendiri.
>
> Maintenance terhubung dengan aset. Status pekerjaan Terjadwal, Dalam Proses, Selesai, atau Terlambat (hasil kalkulasi). Pekerjaan yang melewati tanggal rencana dan belum selesai dihitung Terlambat. Saat selesai, tanggal aktual dan hasil wajib dicatat. Tidak ada PIC teknisi. Admin menentukan status aset akhir secara manual.
>
> Implementasikan notifikasi in-app untuk laporan baru kepada Admin, pembaruan kepada pelapor, dan maintenance mendekati jadwal (tujuh hari). QR duplikat hanya menghasilkan error inline. Notifikasi dapat ditandai dibaca dan membuka halaman terkait. Jangan membuat push notification.
>
> Implementasikan tiga tipe PDF: Data Aset, Laporan Kerusakan (termasuk Temuan Internal dengan sumber dibedakan), dan Maintenance. Filter diterapkan sebelum preview. Preview, unduh, dan cetak harus konsisten. Beri label SIMULASI/PROTOTYPE dan jangan memalsukan dokumen resmi BI.
>
> Buat fixture awal: 20 aset, 8 laporan, 5 temuan, 10 maintenance records, dan 8–10 notifikasi. Data sepenuhnya fiktif dan hanya untuk pengujian. Pastikan setiap status dan skenario yang perlu diuji terwakili. Jangan menyebut fixture sebagai data inventaris aktual.
>
> Jangan mengisi detail yang bertanda `[BELUM DIKONFIRMASI / PERLU INPUT USER]` dengan asumsi. Laporkan keputusan yang dibutuhkan sebelum mengimplementasikan bagian yang bergantung pada detail tersebut. Jangan mengarang data resmi, logo, kop surat, tanda tangan, atau informasi internal instansi.
>
> Bekerjalah bertahap: scaffold dan audit, design system, login/navigasi, master aset/QR, laporan/temuan, maintenance/notifikasi, dashboard/PDF, lalu QA. Setelah setiap tahap, laporkan file yang berubah, fitur yang selesai, fitur yang belum selesai, dan hasil pengujian. Jangan menyatakan fitur selesai sebelum perilakunya benar-benar dicoba pada desktop dan smartphone.

---

## 17. Referensi Dokumen

1. `LaporanKP-implementatif (2).docx` — laporan Kerja Praktik BI SADAR, terutama Bab I, Bab III bagian analisis PIECES, kebutuhan fungsional KF-01 sampai KF-17, Information Architecture, user flow, Information Design, dan metode usability testing.
2. `prd.md` — PRD BI SADAR Flutter v2.0, sumber referensi app flow, role, laporan saya, admin note, Temuan Internal yang disetujui, QR scanner, maintenance, notifikasi, ekspor PDF, dan model data awal.
3. `PRD_Amora_BnB_Frontend_Interactive_Prototype_v1.1.md` — referensi struktur PRD frontend prototype, mock data in-memory, batasan persistensi, acceptance criteria, dan master prompt implementasi.
4. Repository `https://github.com/rhmnnbl26/BI-SADAR` — diperiksa pada 1 Desember 2026; repository tersedia tetapi kosong pada saat pemeriksaan (0 KB, tidak ada isi branch yang dapat diambil).

---

**Akhir PRD — BI SADAR Frontend Interactive Prototype v1.0**
