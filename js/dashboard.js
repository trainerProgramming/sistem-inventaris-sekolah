// js/dashboard.js

document.addEventListener('DOMContentLoaded', () => {
    renderDashboardStats();

    // Hook into our custom event for real-time reactivity without page load
    window.addEventListener('local-storage-update', () => {
        renderDashboardStats();
    });
});

let myChart = null; // Track chart instance so we can destroy/remake reactive

function renderDashboardStats() {
    // 1. Calculate Stats
    const barangData = getInventarisData();
    const pinjamData = getPeminjamanData();
    
    let totalAset = barangData.length;
    let totalStok = 0;
    let totalRusakBerat = 0;
    
    const kondisiCount = {
        'Baik': 0,
        'Rusak Ringan': 0,
        'Rusak Berat': 0
    };

    barangData.forEach(item => {
        const itemStok = parseInt(item.stok) || 0;
        totalStok += itemStok;
        
        if (item.status === 'Rusak Berat') {
            totalRusakBerat += itemStok;
        }

        // Count for chart
        if (item.status && kondisiCount[item.status] !== undefined) {
             kondisiCount[item.status] += itemStok;
        }
    });
    
    // Count specific "Peminjaman Aktif"
    const transaksiAktif = pinjamData.filter(p => p.status === 'Dipinjam').length;

    // Update DOM Stats
    const elAset = document.getElementById('total-aset');
    const elStok = document.getElementById('total-stok');
    const elRusak = document.getElementById('total-rusak');
    const elPinjam = document.getElementById('total-pinjam'); 
    
    if(elAset) elAset.innerText = formatNumberID(totalAset);
    if(elStok) elStok.innerText = formatNumberID(totalStok);
    if(elRusak) elRusak.innerText = formatNumberID(totalRusakBerat);
    if(elPinjam) elPinjam.innerText = formatNumberID(transaksiAktif);

    // 2. Render Chart for Kondisi
    const ctx = document.getElementById('kondisiChart');
    if (ctx) {
        const labels = Object.keys(kondisiCount);
        const chartData = Object.values(kondisiCount);

        let isEmpty = false;
        if (chartData.reduce((a,b)=>a+b, 0) === 0) {
            labels.length = 0;
            labels.push('Belum ada stok');
            chartData.length = 0;
            chartData.push(1); 
            isEmpty = true;
        }

        if (myChart) {
            myChart.destroy(); // Always destroy before remounting reactivity
        }

        myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Stok Berdasarkan Kondisi',
                    data: chartData,
                    backgroundColor: isEmpty ? ['#e0e0e0'] : [
                        '#2ecc71', // Baik: Green
                        '#f1c40f', // Rusak Ringan: Yellow
                        '#e74c3c'  // Rusak Berat: Red
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                    }
                }
            }
        });
    }

    // 3. Render Table
    const elTBody = document.getElementById('recent-tbody');
    if (elTBody) {
        // limit 5 transcations
        const recent = pinjamData.slice(0, 5);
        let htmlContent = '';

        if (recent.length === 0) {
            htmlContent = '<tr><td colspan="5" style="text-align:center; padding: 15px;">Belum ada riwayat transaksi.</td></tr>';
        } else {
            recent.forEach(tx => {
                const brg = barangData.find(b => b.id === tx.barang_id);
                const namaBrg = brg ? brg.nama : '<Small>(Terhapus)</Small>';
                const badgeClass = tx.status === 'Dipinjam' ? 'badge-bad' : 'badge-good';
                const tanggalFormat = tx.tanggal_pinjam ? formatDateID(tx.tanggal_pinjam) : '-';

                htmlContent += `
                <tr style="border-bottom: 1px solid #f0f0f0;">
                    <td style="padding: 10px;">${tx.nama_peminjam}</td>
                    <td style="padding: 10px;">${namaBrg}</td>
                    <td style="padding: 10px;">${tx.jumlah}</td>
                    <td style="padding: 10px;">${tanggalFormat}</td>
                    <td style="padding: 10px;"><span class="badge ${badgeClass}">${tx.status}</span></td>
                </tr>
                `;
            });
        }
        elTBody.innerHTML = htmlContent;
    }
}
