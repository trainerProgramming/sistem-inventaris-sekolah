// js/peminjaman.js

let grid;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', () => {
    populateBarangDropdown();
    renderTable();

    const form = document.getElementById('form-peminjaman');
    if(form) form.addEventListener('submit', handleFormSubmit);

    const btnCancel = document.getElementById('btn-cancel');
    if(btnCancel) btnCancel.addEventListener('click', resetForm);
});

function populateBarangDropdown() {
    const listBarang = getInventarisData();
    let optBarang = '<option value="" disabled selected>Pilih Barang (Hanya Kondisi Baik)</option>';
    
    // Only allow borrowing items in "Baik" condition
    const availItems = listBarang.filter(b => b.status === "Baik");
    
    if(availItems.length === 0) {
        optBarang = '<option value="" disabled selected>Tidak ada stok barang (Kondisi Baik) di Master</option>';
    } else {
        availItems.forEach(b => { 
            optBarang += `<option value="${b.id}">${b.nama} (Stok: ${b.stok})</option>`; 
        });
    }
    
    document.getElementById('barang_id').innerHTML = optBarang;
}

function renderTable() {
    const data = getPeminjamanData();
    const listBarang = getInventarisData();
    
    const tableData = data.map((item, index) => {
        // Resolve item names
        const brg = listBarang.find(b => b.id === item.barang_id);
        const namaBarang = brg ? brg.nama : '<span style="color:red">Barang Terhapus</span>';
        
        return [
            index + 1,
            item.nama_peminjam,
            namaBarang,
            formatNumberID(item.jumlah),
            formatDateID(item.tanggal_pinjam),
            gridjs.html(`<span class="badge ${item.status === 'Dipinjam' ? 'badge-bad' : 'badge-good'}">${item.status}</span>`),
            gridjs.html(`
                ${item.status === 'Dipinjam' ? 
                `<button class="btn btn-sm btn-success" onclick="tandaiDikembalikan('${item.id}')" title="Tandai Dikembalikan">
                    <i class="fa-solid fa-check-to-slot"></i> Kembali
                </button>` : ''}
                <button class="btn btn-sm btn-danger" onclick="deleteItem('${item.id}')" title="Hapus Riwayat">
                    <i class="fa-solid fa-trash"></i> Hapus
                </button>
            `)
        ];
    });

    if (grid) {
        grid.updateConfig({
            data: tableData
        }).forceRender();
    } else {
        const tableWrapper = document.getElementById('table-wrapper');
        if(!tableWrapper) return;
        tableWrapper.innerHTML = '';

        grid = new gridjs.Grid({
            columns: ['No', 'Peminjam', 'Barang', 'Jml', 'Tgl Pinjam', 'Status', { name: 'Aksi', sort: false }],
            data: tableData,
            search: true,
            pagination: { limit: 5 },
            sort: true,
            language: {
                search: { placeholder: 'Cari riwayat...' }
            }
        }).render(tableWrapper);
    }
}

function updateStokBarang(barangId, qty, returnMode = false) {
    const dataBarang = getInventarisData();
    const index = dataBarang.findIndex(b => b.id === barangId);
    if(index !== -1) {
        if(returnMode) {
            dataBarang[index].stok += parseInt(qty);
        } else {
            // Validate if we have enough stock conceptually
            if (dataBarang[index].stok < parseInt(qty)) {
                return false; // Error: Not enough
            }
            dataBarang[index].stok -= parseInt(qty);
        }
        saveInventarisData(dataBarang);
        return true;
    }
    return false; // Error logic fallback
}

function handleFormSubmit(e) {
    e.preventDefault();

    const pinjamId = document.getElementById('pinjam-id').value;
    const peminjam = document.getElementById('nama_peminjam').value.trim();
    const barang_id = document.getElementById('barang_id').value;
    const jumlah = parseInt(document.getElementById('jumlah').value);
    const tanggal_pinjam = document.getElementById('tanggal_pinjam').value;

    // Initial check
    if (!peminjam || !barang_id || !jumlah || !tanggal_pinjam) {
        Swal.fire({ icon: 'error', title: 'Input Tidak Valid', text: 'Tolong lengkapi form dan pastikan ada barang.' });
        return;
    }

    const dataPinjam = getPeminjamanData();

    if (isEditMode) {
       // Edit not allowed
    } else {
        // Mode Insert / Baru
        const successAwal = updateStokBarang(barang_id, jumlah, false);
        if(!successAwal) {
            Swal.fire('Stok Tidak Cukup!', 'Gagal meminjam karena jumlah melebihi sisa stok barang master.', 'error');
            return;
        }

        const newItem = {
            id: Date.now().toString(),
            nama_peminjam: peminjam,
            barang_id: barang_id,
            jumlah: jumlah,
            tanggal_pinjam: tanggal_pinjam,
            status: 'Dipinjam'
        };
        dataPinjam.unshift(newItem);
        savePeminjamanData(dataPinjam);
        
        Swal.fire('Berhasil!', 'Transaksi dicatat, stok Master Inventaris telah auto-berkurang.', 'success');
    }

    resetForm();
    populateBarangDropdown(); // Refresh options in case stock changed
    renderTable();
}

function resetForm() {
    const form = document.getElementById('form-peminjaman');
    if(form) form.reset();
    document.getElementById('pinjam-id').value = '';
    document.getElementById('nama_peminjam').focus();
}

window.tandaiDikembalikan = function(id) {
    Swal.fire({
        title: 'Konfirmasi Pengembalian',
        text: `Barang akan ditandai kembali dan ditambahkan kembali ke stok inventaris?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#2ecc71',
        confirmButtonText: 'Ya, Kembalikan',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            const data = getPeminjamanData();
            const index = data.findIndex(i => i.id === id);
            
            if (index !== -1 && data[index].status === 'Dipinjam') {
                // Return Logic Stock
                updateStokBarang(data[index].barang_id, data[index].jumlah, true);
                
                // Update specific record status
                data[index].status = 'Kembali';
                savePeminjamanData(data);
                
                Swal.fire('Tersimpan!', 'Barang dikembalikan & stok bertambah.', 'success');
                populateBarangDropdown();
                renderTable();
            }
        }
    });
}

window.deleteItem = function(id) {
    const data = getPeminjamanData();
    const item = data.find(i => i.id === id);
    
    if (item) {
        Swal.fire({
            title: 'Hapus Riwayat?',
            html: `Hapus histori pinjaman <b>${item.nama_peminjam}</b>? <br><small style="color:red">Peringatan: Jika masih berstatus dipinjam, stok barang yang hilang tidak akan dikembalikan secara otomatis.</small>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            confirmButtonText: 'Ya, Hapus Data',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const newData = data.filter(i => i.id !== id);
                savePeminjamanData(newData);
                Swal.fire('Terhapus!', 'Histori peminjaman dihapus.', 'success');
                renderTable();
            }
        });
    }
}
