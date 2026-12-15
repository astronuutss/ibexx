/* =====================================================================
   NEXUS ARENA | peserta.js
   Logika halaman daftar peserta (peserta.html).

   - Data peserta diambil dari LocalStorage (fungsi ambilPeserta di main.js)
   - Tabel dibuat otomatis dengan JavaScript (DOM)
   - Pencarian & filter memakai jQuery
   - Hapus peserta memperbarui LocalStorage
   ===================================================================== */

// Array peserta yang sedang ditampilkan (diambil dari LocalStorage)
let daftarPeserta = ambilPeserta();

// Data contoh untuk keperluan demo/presentasi (array of object)
const DATA_CONTOH = [
  { namaTim: 'Garuda Phantom', game: 'mlbb', namaKapten: 'Rizky Pratama', email: 'rizky.pratama@gmail.com', whatsapp: '081234567801', anggota: ['Dimas Ardi', 'Fikri Maulana', 'Reza Aditya', 'Bayu Setiawan'] },
  { namaTim: 'Serang Titans', game: 'mlbb', namaKapten: 'Andika Putra', email: 'andika.putra@gmail.com', whatsapp: '081234567802', anggota: ['Galih Saputra', 'Ilham Ramadhan', 'Rangga Wijaya', 'Tegar Prakoso'] },
  { namaTim: 'Void Reapers', game: 'valorant', namaKapten: 'Aldi Firmansyah', email: 'aldi.firmansyah@yahoo.com', whatsapp: '085712345603', anggota: ['Hendra Gunawan', 'Kevin Santoso', 'Naufal Hakim', 'Yusuf Akbar'] },
  { namaTim: 'Astral Knights', game: 'valorant', namaKapten: 'Fajar Nugroho', email: 'fajar.nugroho@gmail.com', whatsapp: '089612345604', anggota: ['Arif Rahman', 'Bima Sakti', 'Ferdi Kurniawan', 'Raka Pratama'] },
  { namaTim: 'Pixel Samurai', game: 'dota2', namaKapten: 'Bagas Hidayat', email: 'bagas.hidayat@outlook.com', whatsapp: '081398765405', anggota: ['Cahyo Nugraha', 'Danu Prasetyo', 'Eko Wibowo', 'Faisal Anwar'] },
  { namaTim: 'Banten Blaze', game: 'dota2', namaKapten: 'Yoga Ramadhan', email: 'yoga.ramadhan@gmail.com', whatsapp: '082112345606', anggota: ['Agung Firdaus', 'Heru Susanto', 'Iqbal Maulidi', 'Joko Purnomo'] }
];


/* =========================================================
   A. RINGKASAN JUMLAH PESERTA
   ========================================================= */
function renderRingkasan() {
  const jumlahPerGame = hitungPesertaPerGame(daftarPeserta);

  let html =
    '<div class="count-item">' +
      '<p class="count-value">' + daftarPeserta.length + '</p>' +
      '<p class="count-label">total tim dari ' + totalKuota() + ' slot</p>' +
    '</div>';

  DAFTAR_GAME.forEach(function (game) {
    html +=
      '<div class="count-item">' +
        '<p class="count-value">' + jumlahPerGame[game.kode] + '</p>' +
        '<p class="count-label">tim ' + game.singkat + '</p>' +
      '</div>';
  });

  document.getElementById('ringkasanPeserta').innerHTML = html;
}


/* =========================================================
   B. MEMBUAT TABEL PESERTA (DOM + looping)
   ========================================================= */
function renderTabel() {
  const tbody = document.getElementById('tbodyPeserta');
  const kosong = daftarPeserta.length === 0;

  // Selection: tampilkan pesan kosong jika belum ada peserta
  document.getElementById('belumAdaPeserta').hidden = !kosong;
  document.getElementById('wadahTabel').hidden = kosong;
  document.getElementById('toolbar').hidden = kosong;

  tbody.innerHTML = '';

  daftarPeserta.forEach(function (peserta) {
    const game = cariGame(peserta.game);
    const namaGame = game ? game.singkat : peserta.game;
    const baris = document.createElement('tr');

    baris.setAttribute('data-id', peserta.id);
    baris.setAttribute('data-game', peserta.game);

    // escapeHTML dipakai untuk data yang diketik pengguna
    baris.innerHTML =
      '<td data-label="No. peserta"><span class="id-tag">' + formatNomorPeserta(peserta.nomor) + '</span></td>' +
      '<td data-label="Nama tim" class="nama-tim">' + escapeHTML(peserta.namaTim) + '</td>' +
      '<td data-label="Kapten">' + escapeHTML(peserta.namaKapten) + '</td>' +
      '<td data-label="Game"><span class="badge badge-' + peserta.game + '">' + namaGame + '</span></td>' +
      '<td data-label="Email" class="cell-muted">' + escapeHTML(peserta.email) + '</td>' +
      '<td data-label="Terdaftar" class="cell-muted">' + formatTanggalSingkat(peserta.tanggalDaftar) + '</td>' +
      '<td class="aksi">' +
        '<button type="button" class="btn btn-ghost btn-sm btn-detail" data-id="' + peserta.id + '">Detail</button>' +
        '<button type="button" class="btn btn-danger btn-sm btn-hapus" data-id="' + peserta.id + '">Hapus</button>' +
      '</td>';

    tbody.appendChild(baris);
  });
}

// Mengisi pilihan filter game dari array DAFTAR_GAME
function isiFilterGame() {
  const select = document.getElementById('filterGame');

  DAFTAR_GAME.forEach(function (game) {
    const opsi = document.createElement('option');
    opsi.value = game.kode;
    opsi.textContent = game.nama;
    select.appendChild(opsi);
  });
}

// Menggambar ulang seluruh halaman setelah data berubah
function perbaruiHalaman() {
  renderRingkasan();
  renderTabel();
  terapkanFilter();
}


/* =========================================================
   C. PENCARIAN & FILTER DENGAN jQuery
   ========================================================= */
function terapkanFilter() {
  const kataKunci = $('#cariTim').val().trim().toLowerCase();
  const gameDipilih = $('#filterGame').val();
  let jumlahTampil = 0;

  // .each() = looping jQuery untuk setiap baris tabel
  $('#tbodyPeserta tr').each(function () {
    const namaTim = $(this).find('.nama-tim').text().toLowerCase();
    const gameBaris = $(this).attr('data-game');

    const cocokNama = namaTim.indexOf(kataKunci) !== -1;
    const cocokGame = gameDipilih === 'semua' || gameBaris === gameDipilih;

    if (cocokNama && cocokGame) {
      $(this).show();
      jumlahTampil++;
    } else {
      $(this).hide();
    }
  });

  // Informasi jumlah hasil pencarian
  $('#infoHasil').text('Menampilkan ' + jumlahTampil + ' dari ' + daftarPeserta.length + ' tim');

  // Tampilkan pesan jika tidak ada yang cocok
  if (daftarPeserta.length > 0 && jumlahTampil === 0) {
    $('#kataKunciKosong').text($('#cariTim').val().trim());
    $('#tabelPeserta').hide();
    $('#hasilKosong').prop('hidden', false);
  } else {
    $('#tabelPeserta').show();
    $('#hasilKosong').prop('hidden', true);
  }
}

// Event jQuery: dijalankan setiap kali pengguna mengetik / mengganti filter
$(document).ready(function () {
  $('#cariTim').on('input', terapkanFilter);
  $('#filterGame').on('change', terapkanFilter);

  $('#btnResetCari').on('click', function () {
    $('#cariTim').val('');
    $('#filterGame').val('semua');
    terapkanFilter();
    $('#cariTim').trigger('focus');
  });
});


/* =========================================================
   D. HAPUS & DETAIL PESERTA
   ========================================================= */
function cariPesertaById(id) {
  for (let i = 0; i < daftarPeserta.length; i++) {
    if (daftarPeserta[i].id === id) {
      return daftarPeserta[i];
    }
  }
  return null;
}

function hapusPeserta(id) {
  const peserta = cariPesertaById(id);
  if (!peserta) return;

  const yakin = confirm('Hapus tim "' + peserta.namaTim + '" dari daftar peserta?\nData yang dihapus tidak bisa dikembalikan.');
  if (!yakin) return;

  // Simpan array baru tanpa peserta yang dihapus
  daftarPeserta = daftarPeserta.filter(function (item) {
    return item.id !== id;
  });
  simpanPeserta(daftarPeserta);

  // Efek memudar sebelum baris benar-benar hilang
  const baris = document.querySelector('#tbodyPeserta tr[data-id="' + id + '"]');
  if (baris) {
    baris.classList.add('row-removing');
  }

  setTimeout(function () {
    perbaruiHalaman();
    tampilkanToast('Tim ' + peserta.namaTim + ' dihapus dari daftar peserta.', 'info');
  }, 300);
}

function tampilkanDetail(id) {
  const peserta = cariPesertaById(id);
  if (!peserta) return;

  const game = cariGame(peserta.game);

  let daftarAnggota = '';
  peserta.anggota.forEach(function (nama) {
    daftarAnggota += '<li>' + escapeHTML(nama) + '</li>';
  });

  document.getElementById('detailJudul').textContent = peserta.namaTim;
  document.getElementById('detailIsi').innerHTML =
    '<dt>No. peserta</dt><dd>' + formatNomorPeserta(peserta.nomor) + '</dd>' +
    '<dt>Game</dt><dd>' + (game ? game.nama : peserta.game) + '</dd>' +
    '<dt>Kapten</dt><dd>' + escapeHTML(peserta.namaKapten) + '</dd>' +
    '<dt>Email</dt><dd>' + escapeHTML(peserta.email) + '</dd>' +
    '<dt>WhatsApp</dt><dd>' + escapeHTML(peserta.whatsapp) + '</dd>' +
    '<dt>Anggota</dt><dd><ol>' + daftarAnggota + '</ol></dd>' +
    '<dt>Terdaftar</dt><dd>' + formatTanggalSingkat(peserta.tanggalDaftar) + '</dd>';

  bukaModal('modalDetail');
}

// Satu event listener di <tbody> untuk semua tombol (event delegation),
// karena tombol dibuat ulang setiap kali tabel digambar
document.getElementById('tbodyPeserta').addEventListener('click', function (event) {
  const tombol = event.target.closest('button');
  if (!tombol) return;

  const id = Number(tombol.getAttribute('data-id'));

  if (tombol.classList.contains('btn-hapus')) {
    hapusPeserta(id);
  } else if (tombol.classList.contains('btn-detail')) {
    tampilkanDetail(id);
  }
});


/* =========================================================
   E. DATA CONTOH (untuk demo saat presentasi)
   ========================================================= */
function muatDataContoh() {
  let jumlahDitambah = 0;

  DATA_CONTOH.forEach(function (contoh, index) {
    // Lewati jika nama tim sudah ada
    if (namaTimSudahAda(contoh.namaTim, daftarPeserta)) return;

    const tanggal = new Date();
    tanggal.setDate(tanggal.getDate() - (DATA_CONTOH.length - index)); // tanggal daftar berbeda-beda

    daftarPeserta.push({
      id: Date.now() + index,
      nomor: nomorPesertaBerikutnya(daftarPeserta),
      namaTim: contoh.namaTim,
      game: contoh.game,
      namaKapten: contoh.namaKapten,
      email: contoh.email,
      whatsapp: contoh.whatsapp,
      anggota: contoh.anggota.slice(),
      tanggalDaftar: tanggal.toISOString()
    });
    jumlahDitambah++;
  });

  simpanPeserta(daftarPeserta);
  perbaruiHalaman();
  tampilkanToast(jumlahDitambah + ' tim contoh berhasil dimuat.', 'sukses');
}

document.getElementById('btnDataContoh').addEventListener('click', muatDataContoh);


/* =========================================================
   F. JALANKAN SAAT HALAMAN DIMUAT
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  isiFilterGame();
  perbaruiHalaman();
});
