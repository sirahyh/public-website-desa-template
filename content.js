// Semua data berikut adalah contoh untuk demonstrasi.
const desa = {
  nama: 'Desa Sumberasri',
  kecamatan: 'Kecamatan Dukun',
  kabupaten: 'Kabupaten Magelang',
  provinsi: 'Jawa Tengah',
  alamat: 'Jl. Raya Sumberasri No. 12, Dusun Krajan',
  lokasiKantor: '', // Isi dengan koordinat "lintang,bujur". Jika kosong, tampilkan wilayah kecamatan.
  email: 'kantor@sumberasri.example',
  telepon: '(0293) 000 0000',
  jam: 'Senin–Jumat, 08.00–15.00 WIB',
  panorama: 'desa.jpg',
  profil: [
    ['Tentang Desa', 'Di lereng Merapi, mata air yang mengalir sepanjang tahun menghidupi sawah dan kebun warga. Jalan setapak di antara pematang menghubungkan empat dusun dengan pasar dan balai desa di Krajan.'],
    ['Sejarah', 'Pada 1948, warga Krajan, Wanasari, Ngadirejo, dan Tegalrejo menyatukan pengelolaan sumber air. Kesepakatan itu menjadi awal berdirinya desa.'],
    ['Visi dan Misi', 'Menjadi desa mandiri yang menjaga kelestarian alam. Warga dan pemerintah desa merawat jaringan irigasi, membuka ruang usaha bagi perajin, dan mengadakan musyawarah terbuka setiap bulan.']
  ],
  pemerintah: [['Kepala Desa','Arif Pranoto','arif.jpg'],['Sekretaris Desa','Nina Kusuma','nina.jpg'],['Kaur Keuangan','Eko Wibowo','eko.jpg'],['Kasi Pelayanan','Maya Lestari','maya.jpg']],
  // Indeks atasan mengikuti urutan pemerintah, mulai dari 0. Kepala desa tidak memiliki atasan.
  atasan: [null, 0, 1, 0],
  statistik: [['Penduduk','4.286'],['Kepala keluarga','1.312'],['Luas wilayah','6,42 km²'],['Dusun','4']],
  penduduk: [['Laki-laki','2.142'],['Perempuan','2.144'],['Rukun warga','8'],['Rukun tetangga','32']],
  infografis: [
    {judul:'Penduduk',icon:'hall',chartType:'comparison',keterangan:'Komposisi penduduk berdasarkan jenis kelamin',satuan:'jiwa',data:[['Laki-laki',2142],['Perempuan',2144]]},
    {judul:'Kelompok Umur',icon:'chart',chartType:'vertical-bar',keterangan:'Sebaran penduduk menurut usia',satuan:'jiwa',data:[['0–5 tahun',320],['6–12 tahun',580],['13–17 tahun',710],['18–39 tahun',1550],['40–59 tahun',770],['60 tahun ke atas',356]]},
    {judul:'Dusun',icon:'pin',chartType:'horizontal-bar',keterangan:'Jumlah penduduk di setiap dusun',satuan:'jiwa',data:[['Krajan',1230],['Wanasari',1040],['Ngadirejo',980],['Tegalrejo',1036]]},
    {judul:'Status Perkawinan',icon:'file',chartType:'donut',keterangan:'Status perkawinan seluruh penduduk',satuan:'jiwa',data:[['Belum kawin',1690],['Kawin',2330],['Cerai hidup',180],['Cerai mati',86]]},
    {judul:'Pendidikan',icon:'gallery',chartType:'horizontal-bar',keterangan:'Pendidikan terakhir dan penduduk usia sekolah',satuan:'jiwa',data:[['Belum atau tidak sekolah',510],['SD/sederajat',870],['SMP/sederajat',1190],['SMA/sederajat',950],['Diploma',580],['Sarjana ke atas',186]]},
    {judul:'Mata Pencaharian',icon:'leaf',chartType:'cards',keterangan:'Sebaran pekerjaan dan kegiatan utama',satuan:'jiwa',data:[['Petani',1020],['Wiraswasta',540],['Pedagang',320],['Karyawan',410],['Jasa dan lainnya',250],['Pelajar dan belum bekerja',1746]]}
  ],
  galeri: [
    ['senam.jpg','Senam pagi bersama warga','Senam bersama di lapangan desa'],
    ['rapat.jpg','Musyawarah pembangunan desa','Rapat warga di balai desa'],
    ['kerja.jpg','Gotong royong membersihkan jalan','Kerja bakti menjelang musim hujan'],
    ['jalan.jpg','Pembangunan jalan lingkungan','Warga memperbaiki akses antar dusun'],
    ['panen.jpg','Panen padi bersama','Petani Tegalrejo memanen padi'],
    ['anyaman.jpg','Merakit anyaman bambu','Perajin Wanasari membuat keranjang'],
    ['pasar.jpg','Pasar produk desa','Produk kerajinan di pasar Minggu']
  ],
  anggaran: [['Tahun anggaran','2026'],['Pendapatan','Rp2.450.000.000'],['Belanja','Rp2.400.000.000'],['Surplus','Rp50.000.000']],
  layanan: [
    ['Surat Keterangan Domisili','Siapkan KTP, kartu keluarga, dan pengantar RT. Bawa berkas ke loket pelayanan untuk verifikasi alamat.'],
    ['Surat Keterangan Usaha','Bawa KTP, kartu keluarga, foto tempat usaha, dan pengantar RT. Cantumkan jenis usaha serta alamat lengkapnya pada formulir di loket.'],
    ['Pengantar Akta Kelahiran','Bawa surat kelahiran, kartu keluarga, KTP orang tua, dan buku nikah ke kantor desa untuk pemeriksaan data.']
  ],
  berita: [
    {foto:'kerja.jpg',kategori:'Kegiatan',tanggal:'14 Desember 2026',judul:'Warga Bergotong Royong Bersihkan Jalan Desa Menjelang Musim Hujan',isi:['Sejak pukul tujuh pagi, warga Dusun Krajan menyapu jalan dan mengangkat endapan tanah dari saluran di sepanjang jalan menuju pasar. Para pemuda mengangkut daun kering ke rumah kompos.','Perangkat desa menyediakan sarung tangan, karung, dan alat kebersihan. Kegiatan dibagi ke dalam empat kelompok agar sisi jalan, drainase, dan area sekitar halte dapat ditangani bersamaan.','Dalam tiga jam, warga membersihkan sekitar 800 meter jalan. Kerja bakti berikutnya akan menyasar jalur antara balai desa dan sekolah dasar. Warga yang ingin bergabung dapat mendaftar melalui ketua RT masing-masing.']},
    {foto:'panen.jpg',kategori:'Pertanian',tanggal:'9 Desember 2026',judul:'Panen Raya Padi di Dusun Tegalrejo Capai 48 Ton',isi:['Kelompok Tani Sumber Makmur menuntaskan panen di delapan hektare sawah di Dusun Tegalrejo. Hasil rata-rata mencapai enam ton gabah per hektare.','Ketua kelompok tani menyampaikan bahwa perawatan saluran irigasi menjadi kunci selama musim tanam. Jadwal pembagian air yang disepakati bersama membuat lahan di bagian hilir tetap mendapat pasokan cukup.','Petani menyisihkan sebagian hasil panen untuk lumbung desa. Koperasi membantu mengangkut sisa gabah ke tempat pengeringan bersama sebelum dipasarkan melalui jaringan warung lokal.']},
    {foto:'pasar.jpg',kategori:'UMKM',tanggal:'3 Desember 2026',judul:'Pasar Desa Buka Ruang Baru untuk Perajin Anyaman Bambu',isi:['Dua belas perajin dari Wanasari membuka lapak di sisi timur pasar desa. Pengunjung dapat melihat proses pembuatan besek dan memilih keranjang yang dibuat sesuai pesanan.','Lapak bersama memberi kesempatan kepada perajin untuk menampilkan variasi ukuran, bentuk, dan penggunaan produk. Pengelola pasar menyiapkan tempat khusus agar kegiatan produksi dapat disaksikan dengan aman.','Setiap Minggu pagi, perajin juga menggelar kelas menganyam untuk pemula. Pendaftaran dibuka langsung di lapak koperasi mulai pukul delapan. Hasil karya peserta dapat dibawa pulang.']},
    {foto:'senam.jpg',kategori:'Kesehatan',tanggal:'28 November 2026',judul:'Senam Pagi Bersama Ajak Warga Jaga Kebugaran',isi:['Lapangan di depan balai desa ramai sejak pagi ketika warga dari empat dusun berkumpul untuk mengikuti senam bersama. Kegiatan terbuka bagi segala usia dan dipandu kader kesehatan setempat.','Setelah senam, kader membagikan air minum dan mengajak peserta mengenali kebiasaan sederhana yang dapat dilakukan di rumah, seperti berjalan kaki rutin dan menjaga waktu istirahat.','Pemerintah desa merencanakan kegiatan serupa setiap dua pekan. Informasi jadwal akan ditempel di papan pengumuman balai desa dan dibagikan melalui ketua RT.']},
    {foto:'jalan.jpg',kategori:'Pembangunan',tanggal:'21 November 2026',judul:'Perbaikan Jalan Lingkungan Wanasari Mulai Dikerjakan',isi:['Warga dan tim pelaksana desa memulai perbaikan akses lingkungan menuju Dusun Wanasari. Pekerjaan tahap pertama berfokus pada bagian jalan yang paling sering tergenang setelah hujan.','Material dan peralatan disiapkan di tepi jalur agar lalu lintas pejalan kaki tetap dapat lewat. Petugas memasang penanda sementara serta mengarahkan kendaraan ke jalan alternatif selama pengerjaan berlangsung.','Musyawarah dusun menetapkan pemantauan bersama untuk menjaga mutu pekerjaan. Perkembangan pelaksanaan akan diumumkan secara berkala melalui papan informasi di balai desa.']},
    {foto:'rapat.jpg',kategori:'Musyawarah',tanggal:'12 November 2026',judul:'Musyawarah Desa Bahas Prioritas Program Tahun Depan',isi:['Perwakilan warga, kelompok tani, kader kesehatan, dan pemuda bertemu di balai desa untuk menyampaikan usulan kegiatan tahun depan. Setiap dusun mendapat waktu untuk menjelaskan kebutuhan paling mendesak.','Usulan yang mengemuka meliputi perawatan saluran air, peningkatan penerangan jalan, dan ruang pemasaran produk lokal. Tim penyusun mencatat alasan, perkiraan manfaat, serta kelompok warga yang akan terlibat.','Hasil musyawarah akan dirangkum dalam rancangan rencana kerja desa. Warga dapat membaca ringkasannya di papan pengumuman dan memberikan tanggapan sebelum pembahasan berikutnya.']}
  ],
  potensi: [
    ['panen.jpg','Pertanian padi','Kelompok tani mengelola sawah dengan irigasi dari mata air pegunungan. Beras hasil panen tersedia di koperasi desa dalam kemasan 5 kg dan 10 kg.'],
    ['pasar.jpg','Kerajinan bambu','Perajin Wanasari membuat besek dan keranjang dari bambu kebun warga. Temui mereka di pasar desa setiap Minggu pagi untuk memesan atau mengikuti kelas menganyam.'],
    ['desa.jpg','Wisata pematang sawah','Rute jalan kaki sepanjang 2,5 km dimulai di balai desa dan melewati teras sawah hingga mata air. Pemandu lokal menerima kunjungan pada Sabtu dan Minggu pukul 06.00–09.00 WIB.']
  ]
}
desa.berita.forEach((item,index)=>{item.id=`berita-${index+1}`})
if (typeof module !== 'undefined') module.exports = desa
