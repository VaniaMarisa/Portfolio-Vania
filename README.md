# Portfolio Template

Template portfolio personal berbasis HTML, CSS, dan JavaScript. Template ini sengaja dibuat sebagai **static website**: pemilik cukup mengganti isi `js/data.js` dan menaruh file gambar di folder `assets/`. Tidak membutuhkan Laravel, database, atau dashboard admin.

## Mulai menggunakan template

1. Ekstrak ZIP ke folder kerja.
2. Buka folder `portfolio-template` (atau folder hasil ekstraksi) di Visual Studio Code.
3. Buka `js/data.js`.
4. Ganti teks contoh dengan informasi milik sendiri. Hapus item array yang tidak digunakan; jangan menghapus tanda koma/kurung objek secara sembarangan.
5. Simpan foto, logo, gambar project, sertifikat, dan CV pada folder `assets/` yang sesuai.
6. Isi path file pada `js/data.js`, misalnya `assets/images/foto-profil.jpg`.
7. Jalankan `index.html` dengan ekstensi **Live Server** di VS Code.

> Untuk mengganti konten, cukup edit `js/data.js`. Jangan mengubah file HTML, CSS, atau JavaScript lain kecuali memang ingin mengembangkan template.

## Struktur folder aset

- `assets/images/` — foto profil dan gambar pendukung.
- `assets/projects/` — thumbnail/screenshot project.
- `assets/certificates/` — gambar sertifikat.
- `assets/logos/` — logo kampus, organisasi, atau perusahaan.
- `assets/documents/` — CV atau dokumen yang ingin ditautkan.

Nama file disarankan tanpa spasi, misalnya `foto-profil.jpg`, `ruang-ilmu-cover.png`, atau `sertifikat-uiux.jpg`.

## Panduan mengisi `js/data.js`

### 1. Identitas dan SEO

- `owner.name`: nama lengkap yang tampil pada halaman.
- `owner.brand`: nama brand/username portfolio, misalnya `namakamu.dev`.
- `owner.strapText`: tulisan pada tali kartu interaktif.
- `meta.title` dan `meta.description`: judul tab browser dan deskripsi website.
- `meta.themeColor`: warna toolbar browser pada perangkat yang mendukung.

### 2. Hero / halaman pembuka

Isi `hero.welcome`, `hero.headline`, `hero.description`, `hero.roles`, serta teks kedua tombol. `hero.roles` adalah daftar profesi/keahlian yang tampil bergantian.

### 3. Label dan teks antarmuka

Objek `labels` mengatur teks navigasi, judul bagian, teks formulir, dan navigasi footer. Mengubah label tidak mengubah layout atau desain.

### 4. About Me

- `about.lead`: ringkasan singkat tentang diri.
- `about.pillars`: daftar keahlian, pendekatan kerja, atau fokus pengembangan. Tambahkan/hapus objek sesuai kebutuhan.

Format: `{ title: 'Judul', description: 'Penjelasan singkat' }`.

### 5. Foto kartu interaktif

`card.image` adalah gambar kartu/lanyard (bukan sekadar avatar persegi). Isi dengan path gambar jika memiliki desain kartu sendiri. Jika belum ada, biarkan string kosong agar tampilan kartu cadangan tetap digunakan.

### 6. Media sosial dan kontak

Setiap item `socials` menggunakan format:

`{ id: 'github', label: 'GitHub', handle: '@username', url: 'https://github.com/username', icon: 'i-github' }`

Gunakan URL lengkap `https://...`. Ikon bawaan yang tersedia antara lain `i-github`, `i-instagram`, dan `i-tiktok`. Item yang tidak digunakan boleh dihapus.

- `email`: alamat email yang ingin ditampilkan sebagai kanal kontak.
- `contact.endpoint`: endpoint layanan form (misalnya Formspree) jika ingin form mengirim pesan langsung.
- `contact.subject`: subjek email/form.

Jika `endpoint` dan `email` kosong, form akan memberi tahu bahwa pengiriman belum dikonfigurasi. Template tidak akan berpura-pura bahwa pesan berhasil dikirim.

### 7. Pendidikan dan pengalaman

Format item:

`{ title: 'Nama institusi/perusahaan', subtitle: 'Program studi atau jabatan', period: '2023–2026', logo: 'assets/logos/nama.png' }`

Logo bersifat opsional. Jika tidak ada, template menampilkan inisial otomatis.

### 8. Portfolio, sertifikat, pencapaian, dan tech stack

Setiap kategori di dalam `portfolio` memiliki `id`, `label`, `icon`, `items`. Contoh item project:

`{ title: 'Nama Project', description: 'Ringkasan project', image: 'assets/projects/project.png', imageAlt: 'Tampilan project', tags: ['UI/UX', 'Figma'], demo: 'https://...', repo: 'https://...' }`

Kategori `techstack` dapat menggunakan `display: 'tiles'`. Untuk kategori project biasa, biarkan `display` kosong atau gunakan `cards`.

### 9. Tema warna

Warna template bawaan dipertahankan jika semua nilai warna dibiarkan kosong. Jika ingin mengganti palet, isi nilai di `meta.colors` dengan kode warna CSS, misalnya `#101827`. Pilihan yang tersedia: `bg`, `bg2`, `surface`, `surface2`, `text`, `muted`, `accent`, `accent2`, dan `cyan`. `accent` serta `accent2` juga mengatur gradasi utama dan tombol.

### 10. Footer

Atur `footer.description`, `footer.copyright`, dan `footer.year`. Gunakan `year: 'auto'` agar tahun mengikuti tahun saat website dibuka.

## Hal penting

- Template tidak membutuhkan database karena kontennya hanya untuk ditampilkan kepada pengunjung.
- Semua isi `js/data.js` dapat dilihat publik melalui browser. Jangan menaruh password, API key rahasia, token, atau informasi pribadi sensitif di dalamnya.
- File gambar harus benar-benar ada pada lokasi yang ditulis di `data.js`. Perhatikan huruf besar/kecil nama file saat website diunggah ke hosting Linux.
- Form kontak memerlukan endpoint layanan form atau konfigurasi email. Pengiriman form tidak dapat diuji sepenuhnya hanya dengan membuka file lokal.
- Sebelum dipublikasikan, periksa semua tautan, ejaan, informasi, lisensi gambar, dan tampilan pada desktop maupun ponsel.
