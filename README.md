# Demo Website Desa

Website publik dan admin browser ini disiapkan sebagai demo statis untuk dibagikan lewat Cloudflare Pages. Semua pengunjung memulai dari data desa yang sama. Saat seseorang membuat ruang demo, perubahannya disimpan di browser miliknya sendiri selama 24 jam; pengunjung lain tidak melihat perubahan tersebut. Halaman publik pada browser yang sama menampilkan pratinjau hasilnya setelah dimuat ulang.

## Menjalankan di komputer

Perlu Node.js 18 atau lebih baru. Contoh ini memakai port 3001 karena port 3000 bisa dipakai proyek lain:

```sh
cd website-desa
PORT=3001 npm start
```

Buka `http://localhost:3001/admin/`. Jika browser ini belum memiliki akun demo, halaman **Daftar Demo** akan terbuka. Isi nama dan nama pengguna untuk membuat ruang demo baru. Setelah keluar, halaman **Masuk Demo** menampilkan akun demo yang masih tersedia di browser ini, serta tautan **Buat akun demo baru**. Dasbor admin juga memiliki tombol **Daftar demo baru**. Ubah konten dari admin lalu buka website publik di `http://localhost:3001/`. Gunakan **Reset data demo** untuk kembali ke data awal. Jika server sudah berjalan sebelum perubahan ini, hentikan lalu jalankan ulang. Jalankan `npm test` untuk memeriksa alur data.

## Menerbitkan melalui GitHub dan Cloudflare Pages

1. Commit perubahan proyek ini dan push ke branch `main` pada repo GitHub.
2. Di Cloudflare **Workers & Pages**, buat proyek **Pages** dari repo GitHub tersebut. Jika halaman pembuatan aplikasi menawarkan Workers, lanjutkan ke pilihan **Cloudflare Pages**.
3. Pilih branch produksi `main`, biarkan **Root directory** kosong, pilih **Framework preset** `None`, isi **Build command** `npm run build:demo`, dan **Build output directory** `dist`.
4. Setelah deploy pertama selesai, setiap push berikutnya ke `main` akan membangun dan menerbitkan versi baru secara otomatis.

Untuk memeriksa hasil build secara lokal, jalankan `npm run build:demo`. Folder `dist` berisi HTML, CSS, JavaScript, dan gambar saja. Data awal demo selalu berasal dari `content.js` yang dilacak Git, sehingga build lokal dan Cloudflare memakai data yang sama. `data.json` adalah data kerja server Node lokal dan tidak ikut ke Git ataupun hasil deploy. Jika ingin mengubah data awal semua pengunjung, perbarui `content.js`, lalu commit dan push.

Ruang demo memakai penyimpanan browser: identitas ruang disimpan di localStorage dan konten termasuk gambar di IndexedDB. Penyimpanan hanya berlaku pada browser dan perangkat itu, tanpa sinkronisasi lintas perangkat. Ruang demo berakhir setelah 24 jam; browser juga dapat menghapusnya lebih awal ketika pengguna menghapus data situs. Nama pada halaman awal adalah penanda demo, bukan akun dengan kata sandi. Menu Pengelolaan Pengguna tidak ditampilkan dalam versi demo publik.

## Cakupan review admin web

| Menu | Konten yang dikelola | Halaman publik |
| --- | --- | --- |
| Dasbor | Ringkasan dan pintasan | Khusus admin |
| Identitas & Kontak | Nama desa, wilayah, alamat, jam pelayanan, kontak, panorama | Beranda, profil, kontak, header, footer |
| Profil Desa | Tentang desa, sejarah, visi dan misi | Profil Desa |
| Pemerintahan | Perangkat, jabatan, foto, struktur atasan | Profil Desa, Pemerintahan |
| Berita | Foto, kategori, tanggal, judul, isi | Beranda, Berita, Artikel |
| Layanan Desa | Nama layanan dan prosedur | Layanan Desa |
| Potensi Desa | Foto, nama, deskripsi | Beranda, Potensi Desa |
| Galeri | Foto, judul, keterangan | Galeri |
| Statistik Utama | Empat angka ringkasan tetap | Beranda, Profil Desa |
| Data Penduduk | Angka penduduk dan wilayah | Infografis |
| Infografis | Kategori, ikon, jenis grafik, dan nilainya | Infografis |
| APB Desa | Ringkasan anggaran | APB Desa |

Tema admin mengikuti website publik: hijau `#165843`, latar krem `#fafaf6`, garis `#e4e8e2`, dan logo desa. Di desktop menu berada di sidebar; pada layar sempit menu berubah menjadi panel yang dapat dibuka.

Untuk meninjau alur utama, buka Dasbor, periksa formulir Identitas & Kontak, lalu tambahkan satu berita. Berita baru ditempatkan paling atas pada beranda dan daftar berita. Tautan artikel memakai ID tetap agar urutan berita dapat berubah tanpa mengubah tujuan tautan yang sudah dibuat. Pada menu Infografis, kategori dapat ditambah atau dihapus, dan jenis grafik dapat dipilih ketika menambah atau mengedit kategori. Setiap modul memiliki tombol menuju halaman publik terkait.

## Kode aplikasi mobile

Folder [mobile/](mobile/README.md) dan API Node di `server.js` masih ada untuk pengembangan lokal. Keduanya tidak ikut dalam `dist` dan tidak dipakai oleh demo Cloudflare. Jika nanti ingin akun sungguhan atau data yang tersinkron antarpiranti, penyimpanan browser ini perlu diganti dengan layanan backend.
