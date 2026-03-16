// js/inventaris.js

let grid;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', () => {
    // Populate dropdown options first
    populateDropdowns();

    // Initialize Grid.js Document
    renderTable();

    // Trigger Code Generator on Load
    document.getElementById('kode_barang').value = generateKodeBarang();

    // Form submission
    const form = document.getElementById('form-inventaris');
    form.addEventListener('submit', handleFormSubmit);

    // Cancel edit
    const btnCancel = document.getElementById('btn-cancel');
    btnCancel.addEventListener('click', resetForm);
});

function populateDropdowns() {
    const listKategori = getKategoriData();
    const listRuangan = getRuanganData();
    
    let optKategori = '<option value="" disabled selected>Pilih Kategori</option>';
    if(listKategori.length === 0) {
        optKategori = '<option value="" disabled selected>Tolong isi Master Kategori dahulu</option>';
    } else {
        listKategori.forEach(k => { optKategori += `<option value="${k.nama}">${k.nama}</option>`; });
    }

    let optRuangan = '<option value="" disabled selected>Pilih Ruangan Penempatan</option>';
    if(listRuangan.length === 0) {
        optRuangan = '<option value="" disabled selected>Tolong isi Master Ruangan dahulu</option>';
    } else {
        listRuangan.forEach(r => { optRuangan += `<option value="${r.nama}">${r.nama}</option>`; });
    }

    document.getElementById('kategori').innerHTML = optKategori;
    document.getElementById('ruangan').innerHTML = optRuangan;
}

function renderTable() {
    const data = getInventarisData();
    
    // Transform data for Grid.js format
    const tableData = data.map((item, index) => {
        let kondClass = 'badge-good';
        if (item.status === 'Rusak Ringan') kondClass = 'badge-warning';
        if (item.status === 'Rusak Berat') kondClass = 'badge-bad';
        
        return [
            index + 1,
            item.kode_barang || '-',
            item.nama,
            item.kategori,
            item.ruangan || '-',
            formatNumberID(item.stok),
            gridjs.html(`<span class="badge ${kondClass}">${item.status}</span>`),
            item.tanggal_masuk ? formatDateID(item.tanggal_masuk) : formatDateID(item.tanggal),
            gridjs.html(`
                <button class="btn btn-sm btn-primary" onclick="editItem('${item.id}')" title="Edit">
                    <i class="fa-solid fa-pen-to-square"></i> Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteItem('${item.id}')" title="Hapus">
                    <i class="fa-solid fa-trash"></i> Hapus
                </button>
            `)
        ];
    });

    if(grid) {
        grid.updateConfig({
            data: tableData
        }).forceRender();
    } else {
        const tableWrapper = document.getElementById('table-wrapper');
        tableWrapper.innerHTML = ''; // clear previous instance container
        
        grid = new gridjs.Grid({
            columns: ['No', 'Kode', 'Nama', 'Kategori', 'Ruangan', 'Stok', 'Kondisi', 'Masuk', { name: 'Aksi', sort: false }],
            data: tableData,
            search: {
                placeholder: 'Ketik kata kunci pencarian...'
            },
            pagination: {
                previous: 'Sebelumnya',
                next: 'Selanjutnya',
                showing: 'Menampilkan',
                results: () => 'Data'
            }
        }).render(tableWrapper);
    }
}

function handleFormSubmit(e) {
    e.preventDefault();

    const idInput = document.getElementById('barang-id').value;
    const kode_barang = document.getElementById('kode_barang').value.trim();
    const nama = document.getElementById('nama').value.trim();
    const kategori = document.getElementById('kategori').value;
    const ruangan = document.getElementById('ruangan').value;
    const stok = parseInt(document.getElementById('stok').value);
    
    // Get radio select
    const statusRadio = document.querySelector('input[name="status"]:checked');
    const status = statusRadio ? statusRadio.value : '';
    
    const tanggal_masuk = document.getElementById('tanggal_masuk').value;

    if (!kode_barang || !nama || !kategori || !ruangan || !stok || !status) {
        Swal.fire({
            icon: 'error',
            title: 'Input Tidak Valid',
            text: 'Tolong isi semua kolom wajib (*). Pastikan Kategori & Ruangan Master sudah dibuat.'
        });
        return;
    }

    const data = getInventarisData();

    // Check unique kode barang logic
    const existingCodeIndex = data.findIndex(item => item.kode_barang === kode_barang);
    if (existingCodeIndex !== -1 && data[existingCodeIndex].id !== idInput) {
        Swal.fire({ icon: 'error', title: 'Kode Duplikat', text: 'Kode Barang sudah digunakan oleh barang lain!' });
        return;
    }

    if (isEditMode && idInput) {
        // Mode Update
        const index = data.findIndex(item => item.id === idInput);
        if (index !== -1) {
            data[index] = {
                ...data[index],
                kode_barang,
                nama,
                kategori,
                ruangan,
                stok,
                status,
                tanggal_masuk: tanggal_masuk || data[index].tanggal_masuk,
                tanggal: new Date().toISOString() // update timestamp
            };
            saveInventarisData(data);
            Swal.fire('Berhasil!', 'Data inventaris sukses diperbarui.', 'success');
        }
    } else {
        // Mode Insert
        const newItem = {
            id: Date.now().toString(), // unique id minimalis
            kode_barang,
            nama,
            kategori,
            ruangan,
            stok,
            status,
            tanggal_masuk: tanggal_masuk || new Date().toISOString(),
            tanggal: new Date().toISOString()
        };
        data.unshift(newItem); // Tambah di atas
        saveInventarisData(data);
        Swal.fire('Berhasil!', 'Data barang baru telah ditambahkan.', 'success');
    }

    resetForm();
    renderTable(); // Refresh tabel setelah DOM berubah
}

function generateKodeBarang() {
    const data = getInventarisData();
    const prefix = "INV-";
    let maxNum = 0;
    
    data.forEach(item => {
        if(item.kode_barang && item.kode_barang.startsWith(prefix)) {
            const numPart = item.kode_barang.substring(prefix.length);
            const num = parseInt(numPart, 10);
            if(!isNaN(num) && num > maxNum) {
                maxNum = num;
            }
        }
    });
    
    const nextNum = maxNum + 1;
    const formatted = prefix + String(nextNum).padStart(4, '0');
    return formatted;
}

function resetForm() {
    const form = document.getElementById('form-inventaris');
    form.reset();
    document.getElementById('barang-id').value = '';
    document.getElementById('form-title').innerText = 'Tambah Barang Baru';
    
    isEditMode = false;
    document.getElementById('kode_barang').value = generateKodeBarang();
    
    // Kembalikan UI ke insert mode
    document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-save"></i> Simpan Data';
    document.getElementById('btn-cancel').style.display = 'none';
    
    // Autofocus ke field pertama yang bisa diisi
    document.getElementById('nama').focus();
}

window.editItem = function(id) {
    const data = getInventarisData();
    const item = data.find(i => i.id === id);
    if (item) {
        // Populate the form with item data
        document.getElementById('barang-id').value = item.id;
        document.getElementById('kode_barang').value = item.kode_barang || '';
        document.getElementById('nama').value = item.nama;
        document.getElementById('kategori').value = item.kategori || '';
        document.getElementById('ruangan').value = item.ruangan || '';
        document.getElementById('stok').value = item.stok;
        
        // Radio logic set
        const radios = document.getElementsByName('status');
        for (let i = 0; i < radios.length; i++) {
            if(radios[i].value === item.status) {
                radios[i].checked = true;
            }
        }
        
        let txDate = document.getElementById('tanggal_masuk');
        if (item.tanggal_masuk && item.tanggal_masuk.length >= 10) {
            txDate.value = item.tanggal_masuk.substring(0, 10);
        } else {
            txDate.value = '';
        }

        // Ubah UI form ke edit mode
        document.getElementById('form-title').innerText = 'Edit Barang';
        document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-check"></i> Update Data';
        document.getElementById('btn-cancel').style.display = 'inline-flex';
        
        isEditMode = true;
        // Scroll layar ke form untuk kenyamanan UX
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
        document.getElementById('kode_barang').focus();
    }
}

window.deleteItem = function(id) {
    const data = getInventarisData();
    const item = data.find(i => i.id === id);
    
    if (item) {
        Swal.fire({
            title: 'Hapus Barang?',
            text: `Anda yakin ingin menghapus data "${item.nama}" dari inventaris?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#95a5a6',
            confirmButtonText: 'Ya, Hapus Data',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const newData = data.filter(i => i.id !== id);
                saveInventarisData(newData);
                Swal.fire('Terhapus!', 'Satu data inventaris berhasil dihapus.', 'success');
                renderTable(); // Refresh the grid
            }
        });
    }
}
