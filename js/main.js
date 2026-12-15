/* =====================================================================
   NEXUS ARENA | main.js
   File JavaScript utama yang dimuat di SEMUA halaman.

   Isi file:
   1. Data turnamen & data game (object dan array)
   2. Fungsi bantu LocalStorage (ambil & simpan data peserta)
   3. Fungsi bantu umum (format rupiah, tanggal, escape HTML)
   4. Toast notifikasi
   5. Modal (buka & tutup)
   6. Navbar (menu mobile, menu aktif, efek scroll)
   7. Fitur khusus halaman beranda (index.html)
   ===================================================================== */


/* =========================================================
   1. DATA TURNAMEN & DATA GAME
   ========================================================= */

// Object: menyimpan informasi utama turnamen
const TURNAMEN = {
  nama: 'NEXUS ARENA',
  season: 'Season 1',
  kuotaPerGame: 16,                                   // slot tim untuk setiap game
  batasPendaftaran: '20 Desember 2026',
  grandFinal: new Date('2027-01-10T10:00:00+07:00'),  // waktu grand final (WIB)
  lokasiFinal: 'Serang, Banten',
  hadiahPerGame: [                                    // array of object
    { posisi: 'Juara 1', nominal: 12500000 },
    { posisi: 'Juara 2', nominal: 7500000 },
    { posisi: 'Juara 3', nominal: 5000000 }
  ]
};

// Array of object: daftar game yang dipertandingkan
const DAFTAR_GAME = [
  {
    kode: 'mlbb',
    nama: 'Mobile Legends: Bang Bang',
    singkat: 'MLBB',
    platform: 'Mobile',
    format: '5v5, best of 3',
    ikon: 'assets/images/game-mlbb.svg'
  },
  {
    kode: 'valorant',
    nama: 'Valorant',
    singkat: 'Valorant',
    platform: 'PC',
    format: '5v5, best of 1 (13 ronde)',
    ikon: 'assets/images/game-valorant.svg'
  },
  {
    kode: 'dota2',
    nama: 'Dota 2',
    singkat: 'Dota 2',
    platform: 'PC',
    format: '5v5, best of 3',
    ikon: 'assets/images/game-dota2.svg'
  }
];

// Nama "kunci" tempat data peserta disimpan di LocalStorage
const STORAGE_KEY = 'nexusArena_peserta';


/* =========================================================
   2. FUNGSI BANTU LOCALSTORAGE
   ========================================================= */

// Mengambil array peserta dari LocalStorage
function ambilPeserta() {
  const dataMentah = localStorage.getItem(STORAGE_KEY);

  // Selection: jika belum pernah ada data, kembalikan array kosong
  if (dataMentah === null) {
    return [];
  }

  // JSON.parse bisa gagal jika data rusak, jadi dibungkus try...catch
  try {
    const data = JSON.parse(dataMentah);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn('Data peserta di LocalStorage tidak valid, dianggap kosong.', error);
    return [];
  }
}

// Menyimpan array peserta ke LocalStorage (diubah dulu menjadi teks JSON)
function simpanPeserta(daftarPeserta) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarPeserta));
}

// Mencari data game berdasarkan kodenya, contoh: cariGame('mlbb')
function cariGame(kode) {
  for (const game of DAFTAR_GAME) {
    if (game.kode === kode) {
      return game;
    }
  }
  return null;
}

// Menghitung jumlah tim per game. Hasil: { mlbb: 2, valorant: 1, dota2: 0 }
function hitungPesertaPerGame(daftarPeserta) {
  const jumlah = {};

  DAFTAR_GAME.forEach(function (game) {
    jumlah[game.kode] = 0;
  });

  daftarPeserta.forEach(function (peserta) {
    if (jumlah[peserta.game] !== undefined) {
      jumlah[peserta.game]++;
    }
  });

  return jumlah;
}

// Mengecek apakah nama tim sudah dipakai (tidak membedakan huruf besar/kecil)
function namaTimSudahAda(namaTim, daftarPeserta) {
  const namaDicek = normalisasiTeks(namaTim);

  for (let i = 0; i < daftarPeserta.length; i++) {
    if (normalisasiTeks(daftarPeserta[i].namaTim) === namaDicek) {
      return true;
    }
  }
  return false;
}

// Menentukan nomor peserta berikutnya (nomor terbesar + 1)
function nomorPesertaBerikutnya(daftarPeserta) {
  let nomorTerbesar = 0;

  daftarPeserta.forEach(function (peserta) {
    if (peserta.nomor > nomorTerbesar) {
      nomorTerbesar = peserta.nomor;
    }
  });

  return nomorTerbesar + 1;
}

// Total slot seluruh game, contoh: 16 x 3 game = 48
function totalKuota() {
  return TURNAMEN.kuotaPerGame * DAFTAR_GAME.length;
}

// Total hadiah = (jumlah hadiah per game) x jumlah game
function totalHadiah() {
  let hadiahSatuGame = 0;

  for (const hadiah of TURNAMEN.hadiahPerGame) {
    hadiahSatuGame += hadiah.nominal;
  }

  return hadiahSatuGame * DAFTAR_GAME.length;
}


/* =========================================================
   3. FUNGSI BANTU UMUM
   ========================================================= */

// 12500000 -> "Rp12.500.000"
function formatRupiah(angka) {
  return 'Rp' + angka.toLocaleString('id-ID');
}

// 7 -> "NXA-007"
function formatNomorPeserta(nomor) {
  return 'NXA-' + String(nomor).padStart(3, '0');
}

// Tanggal ISO -> "12 Des 2026"
function formatTanggalSingkat(tanggalISO) {
  return new Date(tanggalISO).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

// "  Garuda   Phantom " -> "garuda phantom" (untuk perbandingan nama)
function normalisasiTeks(teks) {
  return String(teks).trim().replace(/\s+/g, ' ').toLowerCase();
}

// Mengubah karakter khusus HTML agar input pengguna aman saat ditampilkan
// (mencegah teks seperti <script> ikut dijalankan sebagai kode)
function escapeHTML(teks) {
  const peta = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(teks).replace(/[&<>"']/g, function (karakter) {
    return peta[karakter];
  });
}

// "Garuda Phantom" -> "GP" (inisial untuk avatar tim)
function inisialTim(namaTim) {
  const kata = String(namaTim).trim().split(/\s+/);
  let inisial = '';

  for (let i = 0; i < kata.length && inisial.length < 2; i++) {
    inisial += kata[i].charAt(0);
  }

  return inisial.toUpperCase();
}


/* =========================================================
   4. TOAST NOTIFIKASI
   tipe: 'sukses' | 'error' | 'info'
   ========================================================= */
function tampilkanToast(pesan, tipe) {
  tipe = tipe || 'sukses';

  // Buat wadah toast sekali saja jika belum ada di halaman
  let wadah = document.getElementById('toastContainer');
  if (!wadah) {
    wadah = document.createElement('div');
    wadah.id = 'toastContainer';
    wadah.className = 'toast-container';
    wadah.setAttribute('aria-live', 'polite');
    document.body.appendChild(wadah);
  }

  const ikon = { sukses: '✓', error: '!', info: 'i' };

  const toast = document.createElement('div');
  toast.className = 'toast toast-' + tipe;
  toast.setAttribute('role', tipe === 'error' ? 'alert' : 'status');
  toast.innerHTML = '<span class="toast-icon" aria-hidden="true">' + ikon[tipe] + '</span><span></span>';
  toast.lastChild.textContent = pesan; // textContent: aman dari HTML berbahaya
  wadah.appendChild(toast);

  // Hilangkan otomatis setelah 3,5 detik
  setTimeout(function () {
    toast.classList.add('hide');
    toast.addEventListener('animationend', function () {
      toast.remove();
    });
  }, 3500);
}


/* =========================================================
   5. MODAL (dipakai di halaman pendaftaran & peserta)
   ========================================================= */
function bukaModal(idModal) {
  const modal = document.getElementById(idModal);
  if (!modal) return;

  modal.classList.add('open');
  document.body.classList.add('no-scroll');

  // Pindahkan fokus ke tombol pertama agar mudah dipakai dengan keyboard
  const tombolPertama = modal.querySelector('.modal-box button, .modal-box a');
  if (tombolPertama) {
    tombolPertama.focus();
  }
}

function tutupModal(idModal) {
  const modal = document.getElementById(idModal);
  if (!modal) return;

  modal.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

// Klik pada elemen yang punya atribut data-tutup-modal akan menutup modal
document.addEventListener('click', function (event) {
  const pemicu = event.target.closest('[data-tutup-modal]');
  if (pemicu) {
    const modal = pemicu.closest('.modal');
    tutupModal(modal.id);
  }
});

// Tombol Escape menutup modal yang sedang terbuka
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    document.querySelectorAll('.modal.open').forEach(function (modal) {
      tutupModal(modal.id);
    });
  }
});


/* =========================================================
   6. NAVBAR
   ========================================================= */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const tombolMenu = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  if (!navbar || !tombolMenu || !menu) return;

  // a) Buka / tutup menu di layar kecil
  tombolMenu.addEventListener('click', function () {
    const terbuka = menu.classList.toggle('open');
    tombolMenu.setAttribute('aria-expanded', terbuka);
    tombolMenu.setAttribute('aria-label', terbuka ? 'Tutup menu' : 'Buka menu');
  });

  // b) Tandai menu halaman yang sedang dibuka
  let halamanSekarang = window.location.pathname.split('/').pop();
  if (halamanSekarang === '') {
    halamanSekarang = 'index.html'; // contoh: https://username.github.io/nexus-arena/
  }

  const semuaLink = document.querySelectorAll('.nav-link');
  semuaLink.forEach(function (link) {
    if (link.getAttribute('href') === halamanSekarang) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // c) Navbar jadi lebih gelap setelah halaman di-scroll
  function cekScroll() {
    if (window.scrollY > 24) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', cekScroll);
  cekScroll();
}


/* =========================================================
   7. FITUR HALAMAN BERANDA (index.html)
   ========================================================= */

// Menampilkan total peserta, total hadiah, jumlah game, dan sisa slot
function renderStatistikBeranda() {
  const daftarPeserta = ambilPeserta();
  const jumlahPeserta = daftarPeserta.length;
  const kuota = totalKuota();
  const persen = Math.min(100, Math.round((jumlahPeserta / kuota) * 100));

  document.getElementById('statPeserta').textContent = jumlahPeserta;
  document.getElementById('statKuota').textContent = kuota;
  document.getElementById('statHadiah').textContent = formatRupiah(totalHadiah());
  document.getElementById('statGame').textContent = DAFTAR_GAME.length;
  document.getElementById('batasDaftar').textContent = TURNAMEN.batasPendaftaran;
  document.getElementById('ctaSlot').textContent = Math.max(0, kuota - jumlahPeserta);

  // Jeda sebentar agar animasi progress bar terlihat
  setTimeout(function () {
    document.getElementById('statProgress').style.width = persen + '%';
  }, 300);
}

// Membuat kartu game secara otomatis dari array DAFTAR_GAME (looping + DOM)
function renderKartuGame() {
  const wadah = document.getElementById('gameGrid');
  const jumlahPerGame = hitungPesertaPerGame(ambilPeserta());
  const hadiahJuara1 = TURNAMEN.hadiahPerGame[0].nominal;
  let html = '';

  DAFTAR_GAME.forEach(function (game) {
    const terisi = jumlahPerGame[game.kode];
    const sisa = TURNAMEN.kuotaPerGame - terisi;
    const persen = Math.min(100, Math.round((terisi / TURNAMEN.kuotaPerGame) * 100));

    // Selection: teks sisa slot berbeda jika slot sudah penuh
    let teksSisa = 'Sisa ' + sisa + ' slot';
    let kelasSisa = '';
    if (sisa <= 0) {
      teksSisa = 'Slot penuh';
      kelasSisa = 'is-full';
    }

    html +=
      '<article class="game-card">' +
        '<div class="game-card-top">' +
          '<div class="game-icon-wrap"><img src="' + game.ikon + '" alt="" width="40" height="40"></div>' +
          '<span class="badge badge-platform">' + game.platform + '</span>' +
        '</div>' +
        '<h3 class="game-name">' + game.nama + '</h3>' +
        '<p class="game-meta">' + game.format + '</p>' +
        '<p class="game-prize"><span>Hadiah juara 1</span>' + formatRupiah(hadiahJuara1) + '</p>' +
        '<div class="slot">' +
          '<div class="slot-text"><span>' + terisi + ' dari ' + TURNAMEN.kuotaPerGame + ' tim</span>' +
          '<span class="' + kelasSisa + '">' + teksSisa + '</span></div>' +
          '<div class="progress"><div class="progress-fill" style="width:' + persen + '%"></div></div>' +
        '</div>' +
        // Link membawa kode game, sehingga pilihan game di form langsung terisi
        '<a href="daftar.html?game=' + game.kode + '" class="btn btn-ghost btn-block">Daftar di ' + game.singkat + '</a>' +
      '</article>';
  });

  wadah.innerHTML = html;
}

// Mengisi tabel pembagian hadiah dari TURNAMEN.hadiahPerGame
function renderTabelHadiah() {
  const tbody = document.getElementById('tabelHadiah');
  let html = '';
  let totalSatuGame = 0;

  TURNAMEN.hadiahPerGame.forEach(function (hadiah) {
    totalSatuGame += hadiah.nominal;
    html += '<tr><th scope="row">' + hadiah.posisi + '</th><td>' + formatRupiah(hadiah.nominal) + '</td></tr>';
  });

  html += '<tr class="prize-total"><th scope="row">Total per game</th><td>' + formatRupiah(totalSatuGame) + '</td></tr>';
  tbody.innerHTML = html;
}

// Hitung mundur menuju grand final, diperbarui setiap 1 detik
function jalankanCountdown() {
  const wadah = document.getElementById('countdown');
  if (!wadah) return;

  const elHari = document.getElementById('cdHari');
  const elJam = document.getElementById('cdJam');
  const elMenit = document.getElementById('cdMenit');
  const elDetik = document.getElementById('cdDetik');
  let timer = null;

  function duaDigit(angka) {
    return String(angka).padStart(2, '0');
  }

  // Mengembalikan true jika waktu grand final sudah tiba
  function perbarui() {
    const selisih = TURNAMEN.grandFinal.getTime() - Date.now();

    if (selisih <= 0) {
      wadah.innerHTML = '<p class="countdown-done">Grand final sedang berlangsung</p>';
      if (timer) clearInterval(timer);
      return true;
    }

    const hari = Math.floor(selisih / 86400000);              // 1 hari  = 86.400.000 ms
    const jam = Math.floor((selisih % 86400000) / 3600000);    // 1 jam   = 3.600.000 ms
    const menit = Math.floor((selisih % 3600000) / 60000);     // 1 menit = 60.000 ms
    const detik = Math.floor((selisih % 60000) / 1000);

    elHari.textContent = duaDigit(hari);
    elJam.textContent = duaDigit(jam);
    elMenit.textContent = duaDigit(menit);
    elDetik.textContent = duaDigit(detik);
    return false;
  }

  const sudahSelesai = perbarui();
  if (!sudahSelesai) {
    timer = setInterval(perbarui, 1000);
  }
}


/* =========================================================
   JALANKAN SAAT HALAMAN SELESAI DIMUAT
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  initNavbar();

  // Tahun di footer selalu mengikuti tahun sekarang
  document.querySelectorAll('.tahun-sekarang').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Selection: fitur beranda hanya dijalankan jika elemennya ada (di index.html)
  if (document.getElementById('gameGrid')) {
    renderStatistikBeranda();
    renderKartuGame();
    renderTabelHadiah();
    jalankanCountdown();
  }
});
