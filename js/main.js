// js/main.js

// Sidebar Toggle Logic
document.addEventListener('DOMContentLoaded', () => {
    const openSidebarBtn = document.getElementById('open-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const sidebar = document.getElementById('sidebar');

    if (openSidebarBtn && sidebar) {
        openSidebarBtn.addEventListener('click', () => {
            sidebar.classList.add('active'); 
        });
    }

    if (closeSidebarBtn && sidebar) {
        closeSidebarBtn.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }

    // Set active nav link based on current URL
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('.nav-links a');
    let hasMatch = false;

    navItems.forEach(item => {
        if (item.getAttribute('href') && currentPath.includes(item.getAttribute('href'))) {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            hasMatch = true;
        }
    });

    // Default to Dashboard if exact root or index.html and no other match
    if (!hasMatch && (currentPath.endsWith('/') || currentPath.endsWith('index.html'))) {
        navItems.forEach(nav => nav.classList.remove('active'));
        const homeLink = document.querySelector('.nav-links a[href="index.html"]');
        if(homeLink) homeLink.classList.add('active');
    } 

    // Seed Data Action
    const btnSeed = document.getElementById('btn-seed-data');
    if(btnSeed) {
        btnSeed.addEventListener('click', () => {
            Swal.fire({
                title: 'Generate Data Dummy?',
                text: "Tindakan ini akan me-reset/menimpa seluruh database Lokal Anda dengan data contoh sistem. Anda yakin?",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#f1c40f',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Ya, Generate Data',
                cancelButtonText: 'Batal'
            }).then((result) => {
                if (result.isConfirmed) {
                    seedDummyData();
                    Swal.fire(
                        'Berhasil!',
                        'Database telah diisi dengan sampel data dummy. Halaman akan termuat ulang.',
                        'success'
                    ).then(() => {
                        window.location.reload();
                    });
                }
            });
        });
    }
});

function seedDummyData() {
    const dTime = new Date().toISOString();
    
    const dummyKategori = [
        { id: "k1", kode_kategori: "KAT-001", nama: "Elektronik", keterangan: "Alat elektronik sekolah" },
        { id: "k2", kode_kategori: "KAT-002", nama: "Furnitur", keterangan: "Meja kursi kelas" }
    ];
    
    const dummyRuangan = [
        { id: "r1", nama: "Lab Komputer 1", penanggung_jawab: "Pak Budi", kapasitas: "40" },
        { id: "r2", nama: "Gudang Utama", penanggung_jawab: "Bu Siti", kapasitas: "1000" }
    ];
    
    const dummySupplier = [
        { id: "s1", nama_toko: "CV Maju Jaya Elektronik", kontak: "0812345678", alamat: "Jl. Sudirman 10" },
        { id: "s2", nama_toko: "PT Bangun Sarana", kontak: "0898765432", alamat: "Jl. Thamrin 20" }
    ];
    
    const dummyBarang = [
        { id: "b1", kode_barang: "INV-0001", nama: "Proyektor Epson X100", kategori: "Elektronik", ruangan: "Lab Komputer 1", stok: 4, status: "Baik", tanggal_masuk: dTime, tanggal: dTime },
        { id: "b2", kode_barang: "INV-0002", nama: "Meja Guru Kayu Jati", kategori: "Furnitur", ruangan: "Gudang Utama", stok: 10, status: "Baik", tanggal_masuk: dTime, tanggal: dTime },
        { id: "b3", kode_barang: "INV-0003", nama: "Monitor LG 24 Inch", kategori: "Elektronik", ruangan: "Lab Komputer 1", stok: 20, status: "Rusak Ringan", tanggal_masuk: dTime, tanggal: dTime },
        { id: "b4", kode_barang: "INV-0004", nama: "Kursi Siswa Besi", kategori: "Furnitur", ruangan: "Gudang Utama", stok: 45, status: "Rusak Berat", tanggal_masuk: dTime, tanggal: dTime }
    ];

    const dummyPinjam = [
        { id: "p1", nama_peminjam: "OSIS SMA", barang_id: "b1", jumlah: 1, tanggal_pinjam: dTime, status: "Dipinjam" },
        { id: "p2", nama_peminjam: "Panitia Pensi", barang_id: "b2", jumlah: 2, tanggal_pinjam: dTime, status: "Dipinjam" }
    ];

    localStorage.setItem('SIS_KATEGORI', JSON.stringify(dummyKategori));
    localStorage.setItem('SIS_RUANGAN', JSON.stringify(dummyRuangan));
    localStorage.setItem('SIS_SUPPLIER', JSON.stringify(dummySupplier));
    localStorage.setItem('SIS_BARANG', JSON.stringify(dummyBarang));
    localStorage.setItem('SIS_PEMINJAMAN', JSON.stringify(dummyPinjam));
}

// Format Angka Ribuan (Format Indonesia)
function formatNumberID(number) {
    if (!number && number !== 0) return '';
    return new Intl.NumberFormat('id-ID').format(number);
}

// Format Tanggal (Format Indonesia: 16 Mar 2026)
function formatDateID(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', options);
}

// Generic LocalStorage Wrapper
function getData(key) {
    if (typeof Storage !== 'undefined') {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } else {
        console.error('Browser tidak mendukung localStorage');
        return [];
    }
}

function saveData(key, data) {
    if (typeof Storage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(data));
        // Push a custom window event for reactive updates across components or same page reload
        window.dispatchEvent(new Event('local-storage-update'));
    }
}

// Specific Getters
function getInventarisData() { return getData('SIS_BARANG'); }
function saveInventarisData(data) { saveData('SIS_BARANG', data); }

function getKategoriData() { return getData('SIS_KATEGORI'); }
function saveKategoriData(data) { saveData('SIS_KATEGORI', data); }

function getRuanganData() { return getData('SIS_RUANGAN'); }
function saveRuanganData(data) { saveData('SIS_RUANGAN', data); }

function getSupplierData() { return getData('SIS_SUPPLIER'); }
function saveSupplierData(data) { saveData('SIS_SUPPLIER', data); }

function getPeminjamanData() { return getData('SIS_PEMINJAMAN'); }
function savePeminjamanData(data) { saveData('SIS_PEMINJAMAN', data); }

// Initialization logic: No dummy data generation
// We let the Local Storage start purely empty as requested.
