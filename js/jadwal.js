/* =====================================================================
   NEXUS ARENA | jadwal.js
   Logika halaman jadwal & klasemen (jadwal.html).

   - Data pertandingan disimpan dalam array of object (data contoh)
   - Jadwal bisa difilter berdasarkan game dan status
   - Klasemen DIHITUNG OTOMATIS dari hasil pertandingan yang selesai
   ===================================================================== */

// Aturan poin (object)
const POIN = { menang: 3, kalah: 0 };

// Label status untuk ditampilkan (object sebagai "kamus")
const LABEL_STATUS = {
  live: 'Live',
  akan: 'Akan datang',
  selesai: 'Selesai'
};

// Array of object: data contoh pertandingan fase grup
// status: 'selesai' | 'live' | 'akan'   skor: null jika belum dimainkan
const DATA_PERTANDINGAN = [
  // ----- Mobile Legends (skor = jumlah game yang dimenangkan, best of 3) -----
  { id: 1,  game: 'mlbb', match: 1, tim1: 'Garuda Phantom', tim2: 'Serang Titans',  tanggal: '2026-12-08', jam: '19:00', status: 'selesai', skor1: 2, skor2: 1 },
  { id: 2,  game: 'mlbb', match: 2, tim1: 'Neon Vipers',    tim2: 'Shadow Wolves',  tanggal: '2026-12-08', jam: '21:00', status: 'selesai', skor1: 2, skor2: 0 },
  { id: 3,  game: 'mlbb', match: 3, tim1: 'Garuda Phantom', tim2: 'Neon Vipers',    tanggal: '2026-12-10', jam: '19:00', status: 'selesai', skor1: 2, skor2: 0 },
  { id: 4,  game: 'mlbb', match: 4, tim1: 'Serang Titans',  tim2: 'Shadow Wolves',  tanggal: '2026-12-12', jam: '19:00', status: 'live',    skor1: 1, skor2: 1 },
  { id: 5,  game: 'mlbb', match: 5, tim1: 'Garuda Phantom', tim2: 'Shadow Wolves',  tanggal: '2026-12-15', jam: '19:00', status: 'akan',    skor1: null, skor2: null },
  { id: 6,  game: 'mlbb', match: 6, tim1: 'Serang Titans',  tim2: 'Neon Vipers',    tanggal: '2026-12-15', jam: '21:00', status: 'akan',    skor1: null, skor2: null },

  // ----- Valorant (skor = jumlah ronde, best of 1) -----
  { id: 7,  game: 'valorant', match: 1, tim1: 'Void Reapers',   tim2: 'Astral Knights', tanggal: '2026-12-09', jam: '18:00', status: 'selesai', skor1: 13, skor2: 9 },
  { id: 8,  game: 'valorant', match: 2, tim1: 'Crimson Owl',    tim2: 'Iron Komodo',    tanggal: '2026-12-09', jam: '20:30', status: 'selesai', skor1: 11, skor2: 13 },
  { id: 9,  game: 'valorant', match: 3, tim1: 'Void Reapers',   tim2: 'Iron Komodo',    tanggal: '2026-12-11', jam: '18:00', status: 'selesai', skor1: 13, skor2: 11 },
  { id: 10, game: 'valorant', match: 4, tim1: 'Astral Knights', tim2: 'Crimson Owl',    tanggal: '2026-12-12', jam: '20:00', status: 'live',    skor1: 7, skor2: 5 },
  { id: 11, game: 'valorant', match: 5, tim1: 'Void Reapers',   tim2: 'Crimson Owl',    tanggal: '2026-12-16', jam: '18:00', status: 'akan',    skor1: null, skor2: null },
  { id: 12, game: 'valorant', match: 6, tim1: 'Astral Knights', tim2: 'Iron Komodo',    tanggal: '2026-12-16', jam: '20:30', status: 'akan',    skor1: null, skor2: null },

  // ----- Dota 2 (skor = jumlah game yang dimenangkan, best of 3) -----
  { id: 13, game: 'dota2', match: 1, tim1: 'Pixel Samurai', tim2: 'Lunar Fang',     tanggal: '2026-12-10', jam: '15:00', status: 'selesai', skor1: 2, skor2: 0 },
  { id: 14, game: 'dota2', match: 2, tim1: 'Storm Raptors', tim2: 'Banten Blaze',   tanggal: '2026-12-10', jam: '18:00', status: 'selesai', skor1: 1, skor2: 2 },
  { id: 15, game: 'dota2', match: 3, tim1: 'Pixel Samurai', tim2: 'Banten Blaze',   tanggal: '2026-12-11', jam: '15:00', status: 'selesai', skor1: 2, skor2: 1 },
  { id: 16, game: 'dota2', match: 4, tim1: 'Lunar Fang',    tim2: 'Storm Raptors',  tanggal: '2026-12-13', jam: '15:00', status: 'akan',    skor1: null, skor2: null },
  { id: 17, game: 'dota2', match: 5, tim1: 'Pixel Samurai', tim2: 'Storm Raptors',  tanggal: '2026-12-17', jam: '15:00', status: 'akan',    skor1: null, skor2: null },
  { id: 18, game: 'dota2', match: 6, tim1: 'Lunar Fang',    tim2: 'Banten Blaze',   tanggal: '2026-12-17', jam: '18:00', status: 'akan',    skor1: null, skor2: null }
];

// Filter yang sedang aktif
let filterGame = 'semua';
let filterStatus = 'semua';
let gameKlasemen = DAFTAR_GAME[0].kode;


/* =========================================================
   A. FUNGSI BANTU
   ========================================================= */

// Gabungkan tanggal & jam menjadi object Date (zona WIB)
function buatWaktu(pertandingan) {
  return new Date(pertandingan.tanggal + 'T' + pertandingan.jam + ':00+07:00');
}

// "2026-12-08" -> "Selasa, 8 Desember 2026"
function formatTanggalPanjang(pertandingan) {
  return buatWaktu(pertandingan).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta'
  });
}

// Pertandingan yang lolos filter game & status
function ambilPertandinganTerfilter() {
  const hasil = DATA_PERTANDINGAN.filter(function (m) {
    const cocokGame = filterGame === 'semua' || m.game === filterGame;
    const cocokStatus = filterStatus === 'semua' || m.status === filterStatus;
    return cocokGame && cocokStatus;
  });

  // Urutkan dari yang paling awal
  hasil.sort(function (a, b) {
    return buatWaktu(a) - buatWaktu(b);
  });

  return hasil;
}


/* =========================================================
   B. TOMBOL FILTER
   ========================================================= */
function renderFilter() {
  // --- Filter game ---
  const pilihanGame = [{ kode: 'semua', singkat: 'Semua game' }].concat(DAFTAR_GAME);
  let htmlGame = '';

  pilihanGame.forEach(function (game) {
    const aktif = game.kode === filterGame;
    htmlGame += '<button type="button" class="chip" data-game="' + game.kode + '" aria-pressed="' + aktif + '">' + game.singkat + '</button>';
  });
  document.getElementById('filterGameJadwal').innerHTML = htmlGame;

  // --- Filter status, lengkap dengan jumlah pertandingan ---
  const pilihanStatus = ['semua', 'live', 'akan', 'selesai'];
  let htmlStatus = '';

  pilihanStatus.forEach(function (status) {
    let jumlah = 0;
    DATA_PERTANDINGAN.forEach(function (m) {
      const cocokGame = filterGame === 'semua' || m.game === filterGame;
      if (cocokGame && (status === 'semua' || m.status === status)) {
        jumlah++;
      }
    });

    const label = status === 'semua' ? 'Semua' : LABEL_STATUS[status];
    const aktif = status === filterStatus;
    htmlStatus += '<button type="button" class="chip" data-status="' + status + '" aria-pressed="' + aktif + '">' +
      label + '<span class="chip-count">' + jumlah + '</span></button>';
  });
  document.getElementById('filterStatusJadwal').innerHTML = htmlStatus;
}


/* =========================================================
   C. DAFTAR PERTANDINGAN (dikelompokkan per tanggal)
   ========================================================= */
function buatKartuPertandingan(m) {
  const game = cariGame(m.game);
  const sudahMain = m.status !== 'akan';

  // Tentukan pemenang hanya jika pertandingan sudah selesai
  let kelasTim1 = '';
  let kelasTim2 = '';
  if (m.status === 'selesai') {
    if (m.skor1 > m.skor2) {
      kelasTim1 = 'is-winner';
      kelasTim2 = 'is-loser';
    } else {
      kelasTim1 = 'is-loser';
      kelasTim2 = 'is-winner';
    }
  }

  // Skor tampil untuk yang sudah/sedang main, tanda "–" untuk yang belum
  const skor1 = sudahMain ? m.skor1 : '–';
  const skor2 = sudahMain ? m.skor2 : '–';

  return (
    '<article class="match-card' + (m.status === 'live' ? ' is-live' : '') + '">' +
      '<header class="match-head">' +
        '<span class="badge badge-' + m.game + '">' + game.singkat + '</span>' +
        '<span>Fase grup, match ' + m.match + '</span>' +
        '<span class="status-pill status-' + m.status + '">' + LABEL_STATUS[m.status] + '</span>' +
      '</header>' +
      // Papan skor: satu baris untuk setiap tim
      '<div class="scoreboard">' +
        '<div class="team-row ' + kelasTim1 + '">' +
          '<span class="team-avatar" aria-hidden="true">' + inisialTim(m.tim1) + '</span>' +
          '<span class="team-name">' + m.tim1 + '</span>' +
          '<span class="team-score' + (sudahMain ? '' : ' is-empty') + '">' + skor1 + '</span>' +
        '</div>' +
        '<div class="team-row ' + kelasTim2 + '">' +
          '<span class="team-avatar" aria-hidden="true">' + inisialTim(m.tim2) + '</span>' +
          '<span class="team-name">' + m.tim2 + '</span>' +
          '<span class="team-score' + (sudahMain ? '' : ' is-empty') + '">' + skor2 + '</span>' +
        '</div>' +
      '</div>' +
      '<footer class="match-foot">' +
        '<time datetime="' + m.tanggal + 'T' + m.jam + '">' + m.jam.replace(':', '.') + ' WIB</time>' +
        '<span>' + game.format + '</span>' +
      '</footer>' +
    '</article>'
  );
}

function renderJadwal() {
  const wadah = document.getElementById('daftarPertandingan');
  const daftar = ambilPertandinganTerfilter();

  if (daftar.length === 0) {
    wadah.innerHTML = '<p class="match-empty">Tidak ada pertandingan dengan filter ini. Pilih game atau status lain.</p>';
    return;
  }

  let html = '';
  let tanggalSebelumnya = '';

  // Looping: setiap ganti tanggal, buat judul hari baru
  for (let i = 0; i < daftar.length; i++) {
    const m = daftar[i];

    if (m.tanggal !== tanggalSebelumnya) {
      if (tanggalSebelumnya !== '') {
        html += '</div></section>'; // tutup grup tanggal sebelumnya
      }
      html += '<section class="match-day"><h3 class="match-day-title">' + formatTanggalPanjang(m) + '</h3><div class="match-grid">';
      tanggalSebelumnya = m.tanggal;
    }

    html += buatKartuPertandingan(m);
  }

  html += '</div></section>';
  wadah.innerHTML = html;
}


/* =========================================================
   D. KLASEMEN (dihitung dari hasil pertandingan)
   ========================================================= */
function hitungKlasemen(kodeGame) {
  // Object: nama tim -> statistik tim
  const tabel = {};

  DATA_PERTANDINGAN.forEach(function (m) {
    if (m.game !== kodeGame) return;

    // Daftarkan kedua tim agar tim yang belum main tetap muncul
    [m.tim1, m.tim2].forEach(function (namaTim) {
      if (!tabel[namaTim]) {
        tabel[namaTim] = { tim: namaTim, main: 0, menang: 0, kalah: 0, skorMasuk: 0, skorKeluar: 0, poin: 0 };
      }
    });

    // Hanya pertandingan yang SELESAI yang dihitung
    if (m.status !== 'selesai') return;

    const timA = tabel[m.tim1];
    const timB = tabel[m.tim2];

    timA.main++;
    timB.main++;
    timA.skorMasuk += m.skor1;
    timA.skorKeluar += m.skor2;
    timB.skorMasuk += m.skor2;
    timB.skorKeluar += m.skor1;

    if (m.skor1 > m.skor2) {
      timA.menang++;
      timA.poin += POIN.menang;
      timB.kalah++;
      timB.poin += POIN.kalah;
    } else {
      timB.menang++;
      timB.poin += POIN.menang;
      timA.kalah++;
      timA.poin += POIN.kalah;
    }
  });

  // Ubah object menjadi array, lalu urutkan untuk menentukan peringkat
  const klasemen = Object.values(tabel);

  klasemen.forEach(function (t) {
    t.selisih = t.skorMasuk - t.skorKeluar;
  });

  klasemen.sort(function (a, b) {
    if (b.poin !== a.poin) return b.poin - a.poin;          // 1. poin terbanyak
    if (b.selisih !== a.selisih) return b.selisih - a.selisih; // 2. selisih skor
    return a.tim.localeCompare(b.tim);                     // 3. abjad
  });

  return klasemen;
}

function renderTabKlasemen() {
  let html = '';

  DAFTAR_GAME.forEach(function (game) {
    const aktif = game.kode === gameKlasemen;
    html += '<button type="button" class="chip" data-klasemen="' + game.kode + '" aria-pressed="' + aktif + '">' + game.singkat + '</button>';
  });

  document.getElementById('tabKlasemen').innerHTML = html;
}

function renderKlasemen() {
  const klasemen = hitungKlasemen(gameKlasemen);
  const game = cariGame(gameKlasemen);
  let html = '';

  klasemen.forEach(function (t, index) {
    const peringkat = index + 1;
    const lolos = peringkat <= 2; // dua teratas lolos playoff

    let teksSelisih = String(t.selisih);
    let kelasSelisih = '';
    if (t.selisih > 0) {
      teksSelisih = '+' + t.selisih;
      kelasSelisih = 'selisih-plus';
    } else if (t.selisih < 0) {
      kelasSelisih = 'selisih-minus';
    }

    html +=
      '<tr class="' + (lolos ? 'zona-playoff' : '') + '">' +
        '<td><span class="rank">' + peringkat + '</span></td>' +
        '<td><div class="standings-team"><span class="team-avatar" aria-hidden="true">' + inisialTim(t.tim) + '</span>' + t.tim + '</div></td>' +
        '<td class="num">' + t.main + '</td>' +
        '<td class="num">' + t.menang + '</td>' +
        '<td class="num">' + t.kalah + '</td>' +
        '<td class="num ' + kelasSelisih + '">' + teksSelisih + '</td>' +
        '<td class="num poin">' + t.poin + '</td>' +
      '</tr>';
  });

  document.getElementById('tbodyKlasemen').innerHTML = html;
  document.getElementById('captionKlasemen').textContent = 'Klasemen ' + game.nama;
}


/* =========================================================
   E. EVENT LISTENER (event delegation pada wadah tombol)
   ========================================================= */

// Tombol dibuat ulang saat render, jadi fokus keyboard dikembalikan ke tombol aktif
function fokuskanTombol(selector) {
  const tombol = document.querySelector(selector);
  if (tombol) {
    tombol.focus();
  }
}

document.getElementById('filterGameJadwal').addEventListener('click', function (event) {
  const tombol = event.target.closest('[data-game]');
  if (!tombol) return;

  filterGame = tombol.getAttribute('data-game');

  // Jika memilih game tertentu, klasemen ikut pindah ke game tersebut
  if (filterGame !== 'semua') {
    gameKlasemen = filterGame;
    renderTabKlasemen();
    renderKlasemen();
  }

  renderFilter();
  renderJadwal();
  fokuskanTombol('#filterGameJadwal [data-game="' + filterGame + '"]');
});

document.getElementById('filterStatusJadwal').addEventListener('click', function (event) {
  const tombol = event.target.closest('[data-status]');
  if (!tombol) return;

  filterStatus = tombol.getAttribute('data-status');
  renderFilter();
  renderJadwal();
  fokuskanTombol('#filterStatusJadwal [data-status="' + filterStatus + '"]');
});

document.getElementById('tabKlasemen').addEventListener('click', function (event) {
  const tombol = event.target.closest('[data-klasemen]');
  if (!tombol) return;

  gameKlasemen = tombol.getAttribute('data-klasemen');
  renderTabKlasemen();
  renderKlasemen();
  fokuskanTombol('#tabKlasemen [data-klasemen="' + gameKlasemen + '"]');
});


/* =========================================================
   F. JALANKAN SAAT HALAMAN DIMUAT
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  renderFilter();
  renderJadwal();
  renderTabKlasemen();
  renderKlasemen();
});
