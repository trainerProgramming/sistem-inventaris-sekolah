// js/kategori.js

let grid;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', () => {
    renderTable();

    // Trigger Code Generator on Load
    document.getElementById('kode_kategori').value = generateKodeKategori();

    const form = document.getElementById('form-kategori');
    if(form) form.addEventListener('submit', handleFormSubmit);

    const btnCancel = document.getElementById('btn-cancel');
    if(btnCancel) btnCancel.addEventListener('click', resetForm);
});

function renderTable() {
    const data = getKategoriData();
    
    const tableData = data.map((item, index) => [
        index + 1,
        item.kode_kategori || '-',
        item.nama,
        item.keterangan || '-',
        gridjs.html(`
            <button class="btn btn-sm btn-primary" onclick="editItem('${item.id}')" title="Edit">
                <i class="fa-solid fa-pen-to-square"></i> Edit
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteItem('${item.id}')" title="Hapus">
                <i class="fa-solid fa-trash"></i> Hapus
            </button>
        `)
    ]);

    if(grid) {
        grid.updateConfig({
            data: tableData
        }).forceRender();
    } else {
        const tableWrapper = document.getElementById('table-wrapper');
        if(!tableWrapper) return;
        tableWrapper.innerHTML = '';
        
        grid = new gridjs.Grid({
            columns: ['No', 'Kode Kategori', 'Nama Kategori', 'Keterangan', { name: 'Aksi', sort: false }],
            data: tableData,
            search: true,
            pagination: { limit: 5 },
            sort: true,
            language: {
                search: { placeholder: 'Cari kategori...' }
            }
        }).render(tableWrapper);
    }
}

function handleFormSubmit(e) {
    e.preventDefault();

    const idInput = document.getElementById('kategori-id').value;
    const kode_kategori = document.getElementById('kode_kategori').value.trim();
    const nama = document.getElementById('nama').value.trim();
    const keterangan = document.getElementById('keterangan').value.trim();

    if (!nama) {
        Swal.fire({ icon: 'error', title: 'Input Tidak Valid', text: 'Tolong isi semua kolom wajib (*)' });
        return;
    }

    const data = getKategoriData();

    if (isEditMode && idInput) {
        const index = data.findIndex(item => item.id === idInput);
        if (index !== -1) {
            data[index].kode_kategori = kode_kategori;
            data[index].nama = nama;
            data[index].keterangan = keterangan;
            saveKategoriData(data);
            Swal.fire('Berhasil!', 'Data Kategori sukses diperbarui.', 'success');
        }
    } else {
        const newItem = {
            id: Date.now().toString(),
            kode_kategori,
            nama,
            keterangan
        };
        data.unshift(newItem);
        saveKategoriData(data);
        Swal.fire('Berhasil!', 'Kategori baru telah ditambahkan.', 'success');
    }

    resetForm();
    renderTable();
}

function generateKodeKategori() {
    const data = getKategoriData();
    const prefix = "KAT-";
    let maxNum = 0;
    
    data.forEach(item => {
        if(item.kode_kategori && item.kode_kategori.startsWith(prefix)) {
            const numPart = item.kode_kategori.substring(prefix.length);
            const num = parseInt(numPart, 10);
            if(!isNaN(num) && num > maxNum) {
                maxNum = num;
            }
        }
    });
    
    const nextNum = maxNum + 1;
    const formatted = prefix + String(nextNum).padStart(3, '0');
    return formatted;
}

function resetForm() {
    const form = document.getElementById('form-kategori');
    if(form) form.reset();
    document.getElementById('kategori-id').value = '';
    document.getElementById('form-title').innerText = 'Tambah Kategori';
    
    isEditMode = false;
    document.getElementById('kode_kategori').value = generateKodeKategori();
    
    document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-save"></i> Simpan Data';
    document.getElementById('btn-cancel').style.display = 'none';
    
    document.getElementById('nama').focus();
}

window.editItem = function(id) {
    const data = getKategoriData();
    const item = data.find(i => i.id === id);
    if (item) {
        document.getElementById('kategori-id').value = item.id;
        document.getElementById('kode_kategori').value = item.kode_kategori || '';
        document.getElementById('nama').value = item.nama;
        document.getElementById('keterangan').value = item.keterangan || '';
        document.getElementById('form-title').innerText = 'Edit Kategori';
        document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-check"></i> Update Data';
        document.getElementById('btn-cancel').style.display = 'inline-flex';
        isEditMode = true;
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
        document.getElementById('nama').focus();
    }
}

window.deleteItem = function(id) {
    const data = getKategoriData();
    const item = data.find(i => i.id === id);
    if (item) {
        Swal.fire({
            title: 'Hapus Kategori?',
            text: `Anda yakin ingin menghapus "${item.nama}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            confirmButtonText: 'Ya, Hapus Data',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const newData = data.filter(i => i.id !== id);
                saveKategoriData(newData);
                Swal.fire('Terhapus!', 'Satu data Kategori berhasil dihapus.', 'success');
                renderTable();
            }
        });
    }
}
