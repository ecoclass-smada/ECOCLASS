
const URL_ECOCLAS = "https://script.google.com/macros/s/AKfycbzHeydoE3gQ-YR-fekAJ8a7BuKPxQiN_fRknRGX2WeZYGWbN_3pgE_a9qeknCJPbWrcvw/exec"

const KUNCI_RIWAYAT = "ecoClasRiwayat";

function bukaHalaman(namaHalaman, tombol) {
    document.querySelectorAll(".halaman").forEach(function(halaman) {
        halaman.classList.remove("aktif");

    });

    const tujuan = document.getElementById(namaHalaman);
    if (tujuan) tujuan.classList.add("aktif");

    document.querySelectorAll(".menu").forEach(function(menu) {
        menu.classList.remove("aktif");
    });

    if (tombol) {
        tombol.classList.add("aktif");
    } else {
        document.querySelectorAll(".menu").forEach(function(menu) {
            if (menu.getAttribute("onclick").includes("'" + namaHalaman + "'")) {
                menu.classList.add("aktif");
            }
        });
    }

    if (namaHalaman === "riwayat") {
        tampilkanRiwayat();
    }
}

function ambilRiwayatLokal() {
    try {
        return JSON.parse(localStorage.getItem(KUNCI_RIWAYAT)) || [];
    } catch (error) {
        return [];
    }
}

function previewFoto() {
    const input = document.getElementById("foto");
    const preview = document.getElementById("previewFoto");
    const files = Array.from(input.files);

    preview.innerHTML = "";

    if (files.length > 5) {
        document.getElementById("pesan").textContent =
            "Maksimal 5 foto. Silakan pilih ulang.";
        input.value = "";
        return;
    }

    files.forEach(function(file) {
        if (!file.type.startsWith("image/")) return;

        const gambar = document.createElement("img");
        gambar.alt = "Pratinjau foto";
        gambar.src = URL.createObjectURL(file);

        gambar.onload = function() {
            URL.revokeObjectURL(gambar.src);
        };

        preview.appendChild(gambar);
    });
}

document.getElementById("foto").addEventListener("change", previewFoto);

document.getElementById("formEcoClas").addEventListener("submit", async function(event) {
    event.preventDefault();

    const pesan = document.getElementById("pesan");
    const tombol = document.getElementById("tombolKirim");
    const nama = document.getElementById("nama").value.trim();
    const foto = Array.from(document.getElementById("foto").files);
alert("Jumlah foto terdeteksi: " + foto.length);
    const lampu = document.getElementById("lampu").checked;
    const kipas = document.getElementById("kipas").checked;
    const lainnya = document.getElementById("lainnya").checked;

    if (!nama) {
        pesan.textContent = "Masukkan nama terlebih dahulu.";
        return;
    }

    if (foto.length > 5) {
        pesan.textContent = "Maksimal 5 foto.";
        return;
    }
if (foto.length < 1) {
    pesan.textContent = "Silakan unggah minimal 1 foto.";
    return;
}

    if (!lampu || !kipas || !lainnya) {
        pesan.textContent = "Centang semua peralatan setelah dipastikan mati.";
        return;
    }

    const sekarang = new Date();

    const laporan = {
        nama: nama,
        tanggal: sekarang.toLocaleDateString("id-ID"),
        waktu: sekarang.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit"
        }),
        lampu: "Sudah dimatikan",
        kipas: "Sudah dimatikan",
        lainnya: "Sudah dimatikan",
        jumlahFoto: foto.length
    };

    const riwayat = ambilRiwayatLokal();
    riwayat.unshift(laporan);

    try {
        localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(riwayat));
    } catch (error) {
        pesan.textContent = "Penyimpanan di browser penuh. Coba hapus sebagian data.";
        return;
    }

    tombol.disabled = true;
    tombol.textContent = "Mengirim laporan...";
    pesan.textContent = "Laporan disimpan di perangkat. Mengirim ke Google Sheets...";

    try {
        await fetch(URL_ECOCLAS, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                nama: laporan.nama,
                tanggal: laporan.tanggal,
                waktu: laporan.waktu,
                lampu: laporan.lampu,
                kipas: laporan.kipas,
                lainnya: laporan.lainnya,
                foto: laporan.jumlahFoto + " foto"
            })
        });

        pesan.textContent =
            "Laporan tersimpan di perangkat dan permintaan pengiriman sudah dikirim. Periksa Google Sheets untuk memastikan data masuk.";
    } catch (error) {
        pesan.textContent =
            "Laporan tersimpan di perangkat, tetapi pengiriman online gagal. Cek koneksi internet.";
    } finally {
        tombol.disabled = false;
        tombol.textContent = "✅ Selesai Pengecekan";
    }

    this.reset();
    document.getElementById("previewFoto").innerHTML = "";

    tampilkanRiwayat();
    bukaHalaman("riwayat");
});

function tampilkanRiwayat() {
    const daftar = document.getElementById("daftarRiwayat");
    const data = ambilRiwayatLokal();

    daftar.innerHTML = "";

    if (data.length === 0) {
        daftar.textContent = "Belum ada laporan di perangkat ini.";
        return;
    }

    data.forEach(function(row) {
        const kartu = document.createElement("div");
        kartu.className = "riwayat-card";

        const judul = document.createElement("h3");
        judul.textContent = "📋 Laporan Pengecekan";
        kartu.appendChild(judul);

        const informasi = [
            ["Nama", row.nama],
            ["Tanggal", row.tanggal],
            ["Waktu", row.waktu],
            ["Lampu", row.lampu],
            ["Kipas", row.kipas],
            ["Peralatan lainnya", row.lainnya],
            ["Bukti foto", row.jumlahFoto + " foto"]
        ];

        informasi.forEach(function(item) {
            const paragraf = document.createElement("p");
            paragraf.textContent = item[0] + ": " + item[1];
            kartu.appendChild(paragraf);
        });

        daftar.appendChild(kartu);
    });
}

function tampilkanRiwayatOnline() {
    const daftar = document.getElementById("daftarRiwayat");
    daftar.textContent = "Memuat laporan dari Google Sheets...";

    const callbackName = "ecoClasCallback";

    delete window[callbackName];

    const scriptLama = document.getElementById("scriptRiwayatOnline");
    if (scriptLama) scriptLama.remove();

    window[callbackName] = function(data) {
        delete window[callbackName];

        if (!Array.isArray(data) || data.length <= 1) {
            daftar.textContent = "Belum ada laporan online.";
            return;
        }

        daftar.innerHTML = "";

        data.slice(1).reverse().forEach(function(row) {
            const kartu = document.createElement("div");
            kartu.className = "riwayat-card";

            const judul = document.createElement("h3");
            judul.textContent = "☁️ Laporan Online";
            kartu.appendChild(judul);

            const informasi = [
                ["Nama", row[0]],
                ["Tanggal", row[1]],
                ["Waktu", row[2]],
                ["Lampu", row[3]],
                ["Kipas", row[4]],
                ["Peralatan lainnya", row[5]],
                ["Bukti foto", row[6]]
            ];

            informasi.forEach(function(item) {
                const paragraf = document.createElement("p");
                paragraf.textContent = item[0] + ": " + (item[1] || "-");
                kartu.appendChild(paragraf);
            });

            daftar.appendChild(kartu);
        });
    };

    const script = document.createElement("script");
    script.id = "scriptRiwayatOnline";
    script.src = URL_ECOCLAS +
        "?callback=" + callbackName +
        "&t=" + Date.now();

    script.onerror = function() {
        delete window[callbackName];
        daftar.textContent =
            "Gagal memuat riwayat online. Periksa koneksi dan pengaturan Apps Script.";
    };

    document.body.appendChild(script);
}

// Tampilkan riwayat lokal saat halaman dibuka
tampilkanRiwayat();
