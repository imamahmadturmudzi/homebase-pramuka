export interface BorangItem {
  kode: string;
  kategori: "01" | "02" | "03" | "04";
  subKategori: string;
  judul: string;
  bobotMaksKomponen: number;
}

export const KATEGORI_LIST = [
  { kode: "01", nama: "Pembinaan Anggota Muda", maks: 168.0 },
  { kode: "02", nama: "Pengelolaan Anggota Dewasa", maks: 157.5 },
  { kode: "03", nama: "Sarana dan Prasarana", maks: 20.4 },
  { kode: "04", nama: "Organisasi, Adm, Keuangan & Kerjasama", maks: 89.6 },
] as const;

export const BORANG_MASTER: BorangItem[] = [
  // 01. Pembinaan Anggota Muda
  { kode: "1.1.1", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Latihan rutin dengan upacara buka-tutup", bobotMaksKomponen: 168 },
  { kode: "1.1.2", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Lomba Tingkat", bobotMaksKomponen: 168 },
  { kode: "1.1.3", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Perkemahan Jumat, Sabtu, Minggu (Perjusami)", bobotMaksKomponen: 168 },
  { kode: "1.1.4", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Kegiatan peduli lingkungan", bobotMaksKomponen: 168 },
  { kode: "1.1.5", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Gladian Pemimpin Regu", bobotMaksKomponen: 168 },
  { kode: "1.1.6", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Dewan Regu", bobotMaksKomponen: 168 },
  { kode: "1.1.7", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Dewan Penggalang", bobotMaksKomponen: 168 },
  { kode: "1.1.8", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Dewan Kehormatan Penggalang", bobotMaksKomponen: 168 },
  { kode: "1.1.9", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Majelis Penggalang", bobotMaksKomponen: 168 },
  { kode: "1.1.10", kategori: "01", subKategori: "1.1 Standar Kegiatan", judul: "Kegiatan lainnya", bobotMaksKomponen: 168 },
  { kode: "1.2.1", kategori: "01", subKategori: "1.2 Pencapaian SKU, SKK, Garuda", judul: "Pencapaian SKU", bobotMaksKomponen: 168 },
  { kode: "1.2.2", kategori: "01", subKategori: "1.2 Pencapaian SKU, SKK, Garuda", judul: "Pencapaian SKK", bobotMaksKomponen: 168 },
  { kode: "1.2.3", kategori: "01", subKategori: "1.2 Pencapaian SKU, SKK, Garuda", judul: "Pencapaian Pramuka Garuda", bobotMaksKomponen: 168 },
  { kode: "1.3.1", kategori: "01", subKategori: "1.3 Jumlah Anggota", judul: "Jumlah Anggota Pasukan / Regu", bobotMaksKomponen: 168 },
  { kode: "1.4.1", kategori: "01", subKategori: "1.4 Penghargaan dan Prestasi", judul: "Tingkat Ranting", bobotMaksKomponen: 168 },
  { kode: "1.4.2", kategori: "01", subKategori: "1.4 Penghargaan dan Prestasi", judul: "Tingkat Cabang", bobotMaksKomponen: 168 },
  { kode: "1.4.3", kategori: "01", subKategori: "1.4 Penghargaan dan Prestasi", judul: "Tingkat Daerah", bobotMaksKomponen: 168 },
  { kode: "1.4.4", kategori: "01", subKategori: "1.4 Penghargaan dan Prestasi", judul: "Tingkat Nasional / Internasional", bobotMaksKomponen: 168 },
  { kode: "1.5.1", kategori: "01", subKategori: "1.5 Pengelolaan Administrasi", judul: "Buku Presensi", bobotMaksKomponen: 168 },
  { kode: "1.5.2", kategori: "01", subKategori: "1.5 Pengelolaan Administrasi", judul: "Buku Daftar Anggota", bobotMaksKomponen: 168 },
  { kode: "1.5.3", kategori: "01", subKategori: "1.5 Pengelolaan Administrasi", judul: "Logbook", bobotMaksKomponen: 168 },

  // 02. Pengelolaan Anggota Dewasa
  { kode: "2.1", kategori: "02", subKategori: "2.1 Jumlah Pembina", judul: "Jumlah Pembina Penggalang", bobotMaksKomponen: 157.5 },
  { kode: "2.2.1", kategori: "02", subKategori: "2.2 Komposisi Kualifikasi Pembina", judul: "Jenjang pelatihan pembina (Orientasi, KMD, KML)", bobotMaksKomponen: 157.5 },
  { kode: "2.2.2", kategori: "02", subKategori: "2.2 Komposisi Kualifikasi Pembina", judul: "Daftar nama pembina ikut kursus kepramukaan lainnya", bobotMaksKomponen: 157.5 },
  { kode: "2.3.1", kategori: "02", subKategori: "2.3 Pengalaman Pembina", judul: "Tingkat Ranting (mis. Pendamping LT II)", bobotMaksKomponen: 157.5 },
  { kode: "2.3.2", kategori: "02", subKategori: "2.3 Pengalaman Pembina", judul: "Tingkat Cabang (mis. Pendamping LT III)", bobotMaksKomponen: 157.5 },
  { kode: "2.5.1", kategori: "02", subKategori: "2.5 Kegiatan Pembina & Mabi", judul: "Rapat koordinasi pembina dan Mabigus", bobotMaksKomponen: 157.5 },
  { kode: "2.5.2", kategori: "02", subKategori: "2.5 Kegiatan Pembina & Mabi", judul: "Rapat pembina Gudep", bobotMaksKomponen: 157.5 },
  { kode: "2.5.3", kategori: "02", subKategori: "2.5 Kegiatan Pembina & Mabi", judul: "Notulen dan risalah rapat", bobotMaksKomponen: 157.5 },
  { kode: "2.5.9", kategori: "02", subKategori: "2.5 Kegiatan Pembina & Mabi", judul: "Program latihan mingguan", bobotMaksKomponen: 157.5 },
  { kode: "2.5.10", kategori: "02", subKategori: "2.5 Kegiatan Pembina & Mabi", judul: "Program kerja Gudep", bobotMaksKomponen: 157.5 },
  { kode: "2.5.11", kategori: "02", subKategori: "2.5 Kegiatan Pembina & Mabi", judul: "Buku catatan setiap pribadi pembina", bobotMaksKomponen: 157.5 },

  // 03. Sarana dan Prasarana
  { kode: "3.1.1", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Bendera semaphore", bobotMaksKomponen: 20.4 },
  { kode: "3.1.2", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Bendera morse", bobotMaksKomponen: 20.4 },
  { kode: "3.1.3", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Peluit", bobotMaksKomponen: 20.4 },
  { kode: "3.1.4", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Tongkat", bobotMaksKomponen: 20.4 },
  { kode: "3.1.5", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Tali", bobotMaksKomponen: 20.4 },
  { kode: "3.1.6", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Kompas", bobotMaksKomponen: 20.4 },
  { kode: "3.1.7", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Peta topografi", bobotMaksKomponen: 20.4 },
  { kode: "3.1.8", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Tenda", bobotMaksKomponen: 20.4 },
  { kode: "3.1.9", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Alat dapur", bobotMaksKomponen: 20.4 },
  { kode: "3.1.10", kategori: "03", subKategori: "3.1 Sarpras Regu", judul: "Alat dan kotak P3K", bobotMaksKomponen: 20.4 },
  { kode: "3.2.1", kategori: "03", subKategori: "3.2 Sarpras Pasukan", judul: "Tenda dapur", bobotMaksKomponen: 20.4 },
  { kode: "3.2.2", kategori: "03", subKategori: "3.2 Sarpras Pasukan", judul: "Alat kebersihan", bobotMaksKomponen: 20.4 },
  { kode: "3.2.3", kategori: "03", subKategori: "3.2 Sarpras Pasukan", judul: "Lemari / kotak kegiatan", bobotMaksKomponen: 20.4 },
  { kode: "3.3.1", kategori: "03", subKategori: "3.3 Sarpras Gugus Depan", judul: "Sanggar Gudep", bobotMaksKomponen: 20.4 },
  { kode: "3.3.2", kategori: "03", subKategori: "3.3 Sarpras Gugus Depan", judul: "Bendera Merah Putih", bobotMaksKomponen: 20.4 },
  { kode: "3.3.3", kategori: "03", subKategori: "3.3 Sarpras Gugus Depan", judul: "Bendera Gudep", bobotMaksKomponen: 20.4 },
  { kode: "3.3.4", kategori: "03", subKategori: "3.3 Sarpras Gugus Depan", judul: "Perpustakaan dan buku kepramukaan", bobotMaksKomponen: 20.4 },

  // 04. Organisasi, Administrasi, Keuangan & Kerjasama
  { kode: "4.1.1", kategori: "04", subKategori: "4.1 Pengelolaan Gudep", judul: "Ketua Gugus Depan", bobotMaksKomponen: 89.6 },
  { kode: "4.1.2", kategori: "04", subKategori: "4.1 Pengelolaan Gudep", judul: "Musyawarah Gugus Depan", bobotMaksKomponen: 89.6 },
  { kode: "4.1.3", kategori: "04", subKategori: "4.1 Pengelolaan Gudep", judul: "Rapat Kerja Gugus Depan", bobotMaksKomponen: 89.6 },
  { kode: "4.1.4", kategori: "04", subKategori: "4.1 Pengelolaan Gudep", judul: "Mabi Gugus Depan", bobotMaksKomponen: 89.6 },
  { kode: "4.2.1", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Papan nama & struktur", bobotMaksKomponen: 89.6 },
  { kode: "4.2.3", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Daftar registrasi anggota peserta didik", bobotMaksKomponen: 89.6 },
  { kode: "4.2.4", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Daftar induk Gugus Depan", bobotMaksKomponen: 89.6 },
  { kode: "4.2.5", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Buku inventaris", bobotMaksKomponen: 89.6 },
  { kode: "4.2.6", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Laporan semester data dan kegiatan", bobotMaksKomponen: 89.6 },
  { kode: "4.2.7", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Logbook", bobotMaksKomponen: 89.6 },
  { kode: "4.2.8", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Program kerja tahunan", bobotMaksKomponen: 89.6 },
  { kode: "4.2.9", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Laporan Gugus Depan", bobotMaksKomponen: 89.6 },
  { kode: "4.2.10", kategori: "04", subKategori: "4.2 Administrasi Gudep", judul: "Buletin / Web / Blog / Medsos", bobotMaksKomponen: 89.6 },
  { kode: "4.4.2", kategori: "04", subKategori: "4.4 Administrasi Keuangan & Kerjasama", judul: "Pembayaran iuran", bobotMaksKomponen: 89.6 },
  { kode: "4.4.3", kategori: "04", subKategori: "4.4 Administrasi Keuangan & Kerjasama", judul: "Laporan keuangan bulanan", bobotMaksKomponen: 89.6 },
  { kode: "4.4.6", kategori: "04", subKategori: "4.4 Administrasi Keuangan & Kerjasama", judul: "Kerjasama dengan Mabigus", bobotMaksKomponen: 89.6 },
  { kode: "4.4.8", kategori: "04", subKategori: "4.4 Administrasi Keuangan & Kerjasama", judul: "Kerjasama dengan orangtua peserta didik", bobotMaksKomponen: 89.6 },
  { kode: "4.4.9", kategori: "04", subKategori: "4.4 Administrasi Keuangan & Kerjasama", judul: "Kerjasama dengan stakeholder", bobotMaksKomponen: 89.6 },
];