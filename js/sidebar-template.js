const sidebarTemplate = `
<div class="sidebar-header">
    <a href="index.html" class="nav-brand">
        <i class="fa-solid fa-boxes-stacked"></i> SIS Enterprise
    </a>
    <button class="close-sidebar" id="close-sidebar">
        <i class="fa-solid fa-xmark"></i>
    </button>
</div>
<ul class="nav-links">
    <li><a href="index.html" data-route="index.html"><i class="fa-solid fa-chart-pie"></i> Dashboard</a></li>
    <li><a href="kategori.html" data-route="kategori.html"><i class="fa-solid fa-tags"></i> Master Kategori</a></li>
    <li><a href="ruangan.html" data-route="ruangan.html"><i class="fa-solid fa-door-open"></i> Master Ruangan</a></li>
    <li><a href="supplier.html" data-route="supplier.html"><i class="fa-solid fa-truck-field"></i> Master Supplier</a></li>
    <li><a href="inventaris.html" data-route="inventaris.html"><i class="fa-solid fa-box"></i> Master Barang</a></li>
    <li><a href="peminjaman.html" data-route="peminjaman.html"><i class="fa-solid fa-handshake"></i> Transaksi Peminjaman</a></li>
    <li><a href="about.html" data-route="about.html"><i class="fa-solid fa-circle-info"></i> Tentang Aplikasi</a></li>
</ul>
    
    <div style="margin-top: auto; padding: 1.5rem; border-top: 1px solid var(--border-color);">
        <button id="btn-seed-data" class="btn btn-primary" style="width: 100%; font-size: 0.85rem;" title="Reset Data & Isi Semua Master/Transaksi dengan Data Dummy">
            <i class="fa-solid fa-database"></i> Generate Dummy Data
        </button>
    </div>
`;
