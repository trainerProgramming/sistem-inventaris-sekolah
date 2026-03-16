# Sistem Inventaris Sekolah (SIS) - Enterprise Edition

Sebuah aplikasi web berbasis **Client-Side Storage (LocalStorage)** untuk mengelola secara utuh ekosistem aset sekolah, mulai dari mendata barang (Inventaris), Kategori pendukung, Distribusi Ruangan, Supplier alat, hingga manajemen sistem operasional Transaksi Peminjaman aset yang mempengaruhi stok riil.

Aplikasi ini dibangun eksklusif menggunakan *Vanilla Web Technologies* (HTML5, CSS3, JS) tanpa ketergantungan backend server eksternal, sehingga menjamin portabilitas, kecepatan seketika, dan pembelajaran algoritma logis DOM secara mandiri.

---

## 🌟 Fitur Utama (Features)

- **Manajemen Berbasis Relasional Semu**: Layaknya database sungguhan, _Master Inventaris_ dan _Transaksi Peminjaman_ akan bergantung langsung dan menarik nilai referensi dari data _Master Kategori_ dan _Master Ruangan_.
- **Sistem Auto-Increment Code**: ID unik seperti `INV-0001` atau `KAT-001` di-generate secara matematis untuk mencegah konflik data.
- **Dynamic Dashboard Metrics**: Semua penambahan dan peminjaman terbaru diwujudkan ke dalam 4 Statistik Indikator Instan, Persentase Doughnut Chart, dan Tabel Tabel 5 Transaksi Terkini secara *real-time*.
- **Perhitungan Stok Otomatis (Trigger)**: Tiap kali alat dipinjam, stok tersisa `Inventaris` berkurang otomatis, dan jika dikembalikan, nominal stok akan pulih seketika.
- **Pencarian, Pengurutan, dan Paginasi Super Cepat**: Bertenagakan library **Grid.js**.
- **Dummy Data Generator (Satu Klik!)**: Telah disiapkan tombol di Sidebar guna me-_reset_ dan menyemai segala form master/transaksi menjadi *Template Sampel Data* berisi aset fiktif siap uji coba. Tidak perlu meng-insert data satu-satu lagi!
- **Responsivitas Layar Mutlak**: Estetika UI terjamin tidak retak/hancur diuji coba via Desktop, Tablet (iPad), hingga layar genggam Smartphone.

## 🛠️ Tech Stack & Library
1. **HTML5**: Struktur laman modern.
2. **CSS3 (Vanilla)**: Styling custom dengan *CSS Variables* untuk tata warna yang sejuk & formasi Grid/Flex.
3. **JavaScript (ES6+)**: Logika reaktivitas modul, manipulasi Array/Object, serta Storage API.
4. **Grid.js**: Render tabel responsif cerdas (Fitur Search, Sort, & Paginate).
5. **Chart.js**: Render Grafik lingkaran statistik interaktif di laman depan.
6. **SweetAlert2**: _Pop-Up Window Alerts_ cerdas menggantikan kotak peringatan bawaan Windows yang kaku.
7. **FontAwesome**: Ikon estetika.

## 📂 Struktur Direktori

```
/
├── css/
│   └── style.css              # Seluruh estetika kustom dan Responsivitas (Media Queries)
├── js/
│   ├── main.js                # Core JS (LocalStorage wrappers, formatter, btn Generator)
│   ├── dashboard.js           # Hitung matematis stat_card, Chart.js, Render Recent Table
│   ├── inventaris.js          # Driver spesifik Logika Master Barang & validasi Relational
│   ├── kategori.js            # Driver Master Kategori
│   ├── ruangan.js             # Driver Master Ruangan
│   ├── supplier.js            # Driver Master Supplier 
│   ├── peminjaman.js          # Logika transaksi kurangi/tambah stok
│   └── sidebar-template.js    # Menyuntikkan template Navigation sidebar ke seluruh web
├── index.html                 # Dashboard (Laman Muka)
├── inventaris.html            # Laporan Utama Sistem
├── kategori.html              
├── ruangan.html               
├── supplier.html              
├── peminjaman.html            
├── about.html                 # Panduan dan Lisensi Sistem
└── README.md                  # Dokumentasi ini
```

## 🚀 Panduan Menjalankan Aplikasi

Aplikasi berjalan sepenuhnya secara mandiri (Standalone) via Browser di _Local Desktop_ Anda. Tidak butuh Node.js, PHP Server, XAMPP, atau Setup Database.

1. Buka *File Explorer* folder aplikasi ini.
2. Temukan file bernama `index.html`.
3. **Klik 2X (Doble Klik)** pada file tersebut, atau seret _(Drag-and-Drop)_ file `index.html` tersebut ke dalam software Browser andalan Anda (Chrome / Edge / Firefox).
4. Untuk memudahkan pengujian, klik tombol **Generate Dummy Data** berwarna biru di bawah bilah menu Navigasi Anda untuk membanjiri sistem dengan data uji seketika!

---
*Proyek ini merupakan purwarupa mandiri guna demonstrasi perantara DOM statis dan antarmuka Storage Database interaktif secara kilat.*
