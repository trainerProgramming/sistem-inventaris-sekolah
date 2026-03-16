// js/ruangan.js

let grid;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', () => {
    renderTable();

    const form = document.getElementById('form-ruangan');
    if(form) form.addEventListener('submit', handleFormSubmit);

    const btnCancel = document.getElementById('btn-cancel');
    if(btnCancel) btnCancel.addEventListener('click', resetForm);
});

function renderTable() {
    const data = getRuanganData();
    
    const tableData = data.map((item, index) => [
        index + 1,
        item.nama,
        item.penanggung_jawab || '-',
        item.kapasitas ? item.kapasitas + ' Orang/Unit' : '-',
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
            columns: ['No', 'Nama Ruangan', 'Penanggung Jawab', 'Kapasitas', { name: 'Aksi', sort: false }],
            data: tableData,
            search: true,
            pagination: { limit: 5 },
            sort: true,
            language: {
                search: { placeholder: 'Cari ruangan...' }
            }
        }).render(tableWrapper);
    }
}

function handleFormSubmit(e) {
    e.preventDefault();

    const idInput = document.getElementById('ruangan-id').value;
    const nama = document.getElementById('nama').value.trim();
    const penanggung_jawab = document.getElementById('penanggung_jawab').value.trim();
    const kapasitas = document.getElementById('kapasitas').value;

    if (!nama) {
        Swal.fire({ icon: 'error', title: 'Input Tidak Valid', text: 'Tolong isi semua kolom wajib (*)' });
        return;
    }

    const data = getRuanganData();

    if (isEditMode && idInput) {
        const index = data.findIndex(item => item.id === idInput);
        if (index !== -1) {
            data[index].nama = nama;
            data[index].penanggung_jawab = penanggung_jawab;
            data[index].kapasitas = kapasitas;
            saveRuanganData(data);
            Swal.fire('Berhasil!', 'Data Ruangan sukses diperbarui.', 'success');
        }
    } else {
        const newItem = {
            id: Date.now().toString(),
            nama,
            penanggung_jawab,
            kapasitas
        };
        data.unshift(newItem);
        saveRuanganData(data);
        Swal.fire('Berhasil!', 'Ruangan baru telah ditambahkan.', 'success');
    }

    resetForm();
    renderTable();
}

function resetForm() {
    const form = document.getElementById('form-ruangan');
    if(form) form.reset();
    document.getElementById('ruangan-id').value = '';
    document.getElementById('form-title').innerText = 'Tambah Ruangan';
    document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-save"></i> Simpan Data';
    document.getElementById('btn-cancel').style.display = 'none';
    isEditMode = false;
    document.getElementById('nama').focus();
}

window.editItem = function(id) {
    const data = getRuanganData();
    const item = data.find(i => i.id === id);
    if (item) {
        document.getElementById('ruangan-id').value = item.id;
        document.getElementById('nama').value = item.nama;
        document.getElementById('penanggung_jawab').value = item.penanggung_jawab || '';
        document.getElementById('kapasitas').value = item.kapasitas || '';
        document.getElementById('form-title').innerText = 'Edit Ruangan';
        document.getElementById('btn-submit').innerHTML = '<i class="fa-solid fa-check"></i> Update Data';
        document.getElementById('btn-cancel').style.display = 'inline-flex';
        isEditMode = true;
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
        document.getElementById('nama').focus();
    }
}

window.deleteItem = function(id) {
    const data = getRuanganData();
    const item = data.find(i => i.id === id);
    if (item) {
        Swal.fire({
            title: 'Hapus Ruangan?',
            text: `Anda yakin ingin menghapus "${item.nama}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            confirmButtonText: 'Ya, Hapus Data',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const newData = data.filter(i => i.id !== id);
                saveRuanganData(newData);
                Swal.fire('Terhapus!', 'Satu data Ruangan berhasil dihapus.', 'success');
                renderTable();
            }
        });
    }
}
