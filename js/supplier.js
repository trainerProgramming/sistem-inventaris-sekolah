// js/supplier.js

let grid;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', () => {
    renderTable();

    const form = document.getElementById('form-supplier');
    if(form) form.addEventListener('submit', handleFormSubmit);

    const btnCancel = document.getElementById('btn-cancel');
    if(btnCancel) btnCancel.addEventListener('click', resetForm);
});

function renderTable() {
    const data = getSupplierData();
    
    const tableData = data.map((item, index) => [
        index + 1,
        item.nama_toko,
        item.kontak,
        item.alamat,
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
            columns: ['No', 'Nama Toko', 'Kontak', 'Alamat', { name: 'Aksi', sort: false }],
            data: tableData,
            search: true,
            pagination: { limit: 5 },
            sort: true,
            language: {
                search: { placeholder: 'Cari supplier...' }
            }
        }).render(tableWrapper);
    }
}

function handleFormSubmit(e) {
    e.preventDefault();

    const idInput = document.getElementById('supplier-id').value;
    const namatoko = document.getElementById('namatoko').value.trim();
    const kontak = document.getElementById('kontak').value.trim();
    const alamat = document.getElementById('alamat').value.trim();

    if (!namatoko || !kontak) {
        Swal.fire({ icon: 'error', title: 'Input Tidak Valid', text: 'Tolong isi semua kolom wajib (*)' });
        return;
    }

    const data = getSupplierData();

    if (isEditMode && idInput) {
        const index = data.findIndex(item => item.id === idInput);
        if (index !== -1) {
            data[index].nama_toko = namatoko;
            data[index].kontak = kontak;
            data[index].alamat = alamat;
            saveSupplierData(data);
            Swal.fire('Berhasil!', 'Data Supplier sukses diperbarui.', 'success');
        }
    } else {
        const newItem = {
            id: Date.now().toString(),
            nama_toko: namatoko,
            kontak,
            alamat
        };
        data.unshift(newItem);
        saveSupplierData(data);
        Swal.fire('Berhasil!', 'Supplier baru telah ditambahkan.', 'success');
    }

    resetForm();
    renderTable();
}

function resetForm() {
    const form = document.getElementById('form-supplier');
    if(form) form.reset();
    document.getElementById('supplier-id').value = '';
    document.getElementById('form-title').innerText = 'Tambah Supplier';
    document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-save"></i> Simpan Data';
    document.getElementById('btn-cancel').style.display = 'none';
    isEditMode = false;
    document.getElementById('namatoko').focus();
}

window.editItem = function(id) {
    const data = getSupplierData();
    const item = data.find(i => i.id === id);
    if (item) {
        document.getElementById('supplier-id').value = item.id;
        document.getElementById('namatoko').value = item.nama_toko;
        document.getElementById('kontak').value = item.kontak || '';
        document.getElementById('alamat').value = item.alamat || '';
        
        document.getElementById('form-title').innerText = 'Edit Supplier';
        document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-check"></i> Update Data';
        document.getElementById('btn-cancel').style.display = 'inline-flex';
        isEditMode = true;
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
        document.getElementById('namatoko').focus();
    }
}

window.deleteItem = function(id) {
    const data = getSupplierData();
    const item = data.find(i => i.id === id);
    if (item) {
        Swal.fire({
            title: 'Hapus Supplier?',
            text: `Anda yakin ingin menghapus "${item.nama_toko}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            confirmButtonText: 'Ya, Hapus Data',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const newData = data.filter(i => i.id !== id);
                saveSupplierData(newData);
                Swal.fire('Terhapus!', 'Satu data Supplier berhasil dihapus.', 'success');
                renderTable();
            }
        });
    }
}
