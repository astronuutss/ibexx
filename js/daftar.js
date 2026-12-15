/* =====================================================================
   NEXUS ARENA | daftar.js
   Logika halaman pendaftaran tim (daftar.html).

   Alur:
   1. Isi pilihan game & sisa slot dari data di main.js
   2. Saat form di-submit: ambil data -> validasi -> cek nama tim
      -> simpan ke LocalStorage -> tampilkan notifikasi berhasil
   ===================================================================== */

// ---------- Elemen DOM yang sering dipakai ----------
const formDaftar = document.getElementById('formDaftar');
const selectGame = document.getElementById('game');

// Jumlah anggota selain kapten (1 kapten + 4 anggota = 5 pemain)
const JUMLAH_ANGGOTA = 4;

// ---------- Pola validasi (Regular Expression) ----------
// Email: teks@teks.domain (domain minimal 2 huruf), contoh: kapten@gmail.com
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
// WhatsApp (setelah dinormalisasi): diawali 08, total 10 sampai 13 digit
const POLA_WHATSAPP = /^08[1-9][0-9]{7,10}$/;
// Nama orang: huruf, spasi, titik, apostrof, dan tanda hubung
const POLA_NAMA_ORANG = /^[A-Za-z\s.'-]+$/;


/* =========================================================
   A. MENYIAPKAN TAMPILAN FORM
   ========================================================= */

// Mengisi <select> game dari array DAFTAR_GAME (looping)
function isiPilihanGame() {
  const jumlahPerGame = hitungPesertaPerGame(ambilPeserta());
  const nilaiSebelumnya = selectGame.value;

  // Hapus opsi lama, sisakan opsi pertama "Pilih game"
  selectGame.length = 1;

  DAFTAR_GAME.forEach(function (game) {
    const opsi = document.createElement('option');
    opsi.value = game.kode;

    // Selection: jika slot penuh, opsi tidak bisa dipilih
    if (jumlahPerGame[game.kode] >= TURNAMEN.kuotaPerGame) {
      opsi.textContent = game.nama + ' (slot penuh)';
      opsi.disabled = true;
    } else {
      opsi.textContent = game.nama;
    }

    selectGame.appendChild(opsi);
  });

  selectGame.value = nilaiSebelumnya;
}

// Jika halaman dibuka dari link "daftar.html?game=mlbb", pilih game itu otomatis
function pilihGameDariURL() {
  const parameter = new URLSearchParams(window.location.search);
  const kodeGame = parameter.get('game');

  if (kodeGame && cariGame(kodeGame)) {
    selectGame.value = kodeGame;
  }
}

// Menampilkan sisa slot per game di panel samping
function renderSisaSlot() {
  const daftar = document.getElementById('slotList');
  const jumlahPerGame = hitungPesertaPerGame(ambilPeserta());
  let html = '';

  for (let i = 0; i < DAFTAR_GAME.length; i++) {
    const game = DAFTAR_GAME[i];
    const terisi = jumlahPerGame[game.kode];
    const sisa = TURNAMEN.kuotaPerGame - terisi;
    const persen = Math.min(100, Math.round((terisi / TURNAMEN.kuotaPerGame) * 100));
    const teksSisa = sisa > 0 ? 'sisa ' + sisa + ' slot' : 'penuh';

    html +=
      '<li>' +
        '<div class="slot-list-head"><span>' + game.singkat + '</span>' +
        '<span class="' + (sisa > 0 ? '' : 'is-full') + '">' + terisi + '/' + TURNAMEN.kuotaPerGame + ', ' + teksSisa + '</span></div>' +
        '<div class="progress"><div class="progress-fill" style="width:' + persen + '%"></div></div>' +
      '</li>';
  }

  daftar.innerHTML = html;
}


/* =========================================================
   B. MENAMPILKAN & MENGHAPUS PESAN ERROR
   ========================================================= */
function tampilkanError(idInput, pesan) {
  const input = document.getElementById(idInput);
  const kotakError = document.getElementById('error-' + idInput);

  input.classList.add('is-invalid');
  input.classList.remove('is-valid');
  input.setAttribute('aria-invalid', 'true');
  kotakError.textContent = pesan;
}

function tandaiValid(idInput) {
  const input = document.getElementById(idInput);
  const kotakError = document.getElementById('error-' + idInput);

  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
  input.removeAttribute('aria-invalid');
  kotakError.textContent = '';
}

// Membersihkan semua tanda merah/hijau (dipakai setelah reset form)
function bersihkanStatusForm() {
  formDaftar.querySelectorAll('.is-invalid, .is-valid').forEach(function (input) {
    input.classList.remove('is-invalid', 'is-valid');
    input.removeAttribute('aria-invalid');
  });
  formDaftar.querySelectorAll('.error-msg').forEach(function (kotak) {
    kotak.textContent = '';
  });
}


/* =========================================================
   C. MENGAMBIL DATA FORM
   ========================================================= */

// "+62 812-3456-7890" -> "081234567890"
function normalisasiWhatsApp(nomor) {
  let hasil = nomor.replace(/[\s-]/g, ''); // hapus spasi & tanda hubung

  if (hasil.startsWith('+62')) {
    hasil = '0' + hasil.slice(3);
  } else if (hasil.startsWith('62')) {
    hasil = '0' + hasil.slice(2);
  }

  return hasil;
}

// Mengumpulkan semua nilai input menjadi satu object
function ambilDataForm() {
  const anggota = [];
  for (let i = 1; i <= JUMLAH_ANGGOTA; i++) {
    anggota.push(document.getElementById('anggota' + i).value.trim());
  }

  return {
    namaTim: document.getElementById('namaTim').value.trim().replace(/\s+/g, ' '),
    game: selectGame.value,
    namaKapten: document.getElementById('namaKapten').value.trim().replace(/\s+/g, ' '),
    email: document.getElementById('email').value.trim().toLowerCase(),
    whatsapp: normalisasiWhatsApp(document.getElementById('whatsapp').value.trim()),
    anggota: anggota,
    setuju: document.getElementById('setuju').checked
  };
}


/* =========================================================
   D. VALIDASI FORM
   Mengembalikan true jika semua input benar
   ========================================================= */
function validasiForm(data) {
  const daftarPeserta = ambilPeserta();
  let semuaValid = true;

  // 1) Nama tim: wajib, minimal 3 karakter, tidak boleh kembar
  if (data.namaTim === '') {
    tampilkanError('namaTim', 'Nama tim wajib diisi.');
    semuaValid = false;
  } else if (data.namaTim.length < 3) {
    tampilkanError('namaTim', 'Nama tim minimal 3 karakter.');
    semuaValid = false;
  } else if (namaTimSudahAda(data.namaTim, daftarPeserta)) {
    tampilkanError('namaTim', 'Nama tim "' + data.namaTim + '" sudah terdaftar. Gunakan nama lain.');
    semuaValid = false;
  } else {
    tandaiValid('namaTim');
  }

  // 2) Game: wajib dipilih dan slot masih ada
  const jumlahPerGame = hitungPesertaPerGame(daftarPeserta);
  if (data.game === '') {
    tampilkanError('game', 'Pilih game yang akan diikuti.');
    semuaValid = false;
  } else if (jumlahPerGame[data.game] >= TURNAMEN.kuotaPerGame) {
    tampilkanError('game', 'Slot untuk game ini sudah penuh. Pilih game lain.');
    semuaValid = false;
  } else {
    tandaiValid('game');
  }

  // 3) Nama kapten: wajib, minimal 3 huruf, hanya huruf
  if (data.namaKapten === '') {
    tampilkanError('namaKapten', 'Nama kapten wajib diisi.');
    semuaValid = false;
  } else if (data.namaKapten.length < 3) {
    tampilkanError('namaKapten', 'Nama kapten minimal 3 huruf.');
    semuaValid = false;
  } else if (!POLA_NAMA_ORANG.test(data.namaKapten)) {
    tampilkanError('namaKapten', 'Nama kapten hanya boleh berisi huruf dan spasi.');
    semuaValid = false;
  } else {
    tandaiValid('namaKapten');
  }

  // 4) Email: wajib dan formatnya benar
  if (data.email === '') {
    tampilkanError('email', 'Email kapten wajib diisi.');
    semuaValid = false;
  } else if (!POLA_EMAIL.test(data.email)) {
    tampilkanError('email', 'Format email tidak valid. Contoh yang benar: kapten@gmail.com');
    semuaValid = false;
  } else {
    tandaiValid('email');
  }

  // 5) WhatsApp: wajib dan formatnya nomor HP Indonesia
  if (data.whatsapp === '') {
    tampilkanError('whatsapp', 'Nomor WhatsApp wajib diisi.');
    semuaValid = false;
  } else if (!POLA_WHATSAPP.test(data.whatsapp)) {
    tampilkanError('whatsapp', 'Nomor tidak valid. Gunakan format 08xxxxxxxxxx (10–13 digit angka).');
    semuaValid = false;
  } else {
    tandaiValid('whatsapp');
  }

  // 6) Anggota: semua wajib diisi dan tidak boleh ada nama yang sama
  const namaTerpakai = [normalisasiTeks(data.namaKapten)];

  for (let i = 0; i < data.anggota.length; i++) {
    const idInput = 'anggota' + (i + 1);
    const nama = data.anggota[i];

    if (nama === '') {
      tampilkanError(idInput, 'Nama anggota ' + (i + 1) + ' wajib diisi.');
      semuaValid = false;
    } else if (nama.length < 2) {
      tampilkanError(idInput, 'Nama anggota minimal 2 huruf.');
      semuaValid = false;
    } else if (namaTerpakai.includes(normalisasiTeks(nama))) {
      tampilkanError(idInput, 'Nama ini sudah dipakai kapten atau anggota lain.');
      semuaValid = false;
    } else {
      tandaiValid(idInput);
      namaTerpakai.push(normalisasiTeks(nama));
    }
  }

  // 7) Checkbox persetujuan wajib dicentang
  const kotakErrorSetuju = document.getElementById('error-setuju');
  if (!data.setuju) {
    kotakErrorSetuju.textContent = 'Centang persetujuan peraturan untuk melanjutkan.';
    semuaValid = false;
  } else {
    kotakErrorSetuju.textContent = '';
  }

  return semuaValid;
}


/* =========================================================
   E. MENAMPILKAN MODAL BERHASIL
   ========================================================= */
function tampilkanModalSukses(peserta) {
  const game = cariGame(peserta.game);

  document.getElementById('modalSuksesPesan').textContent =
    'Tim ' + peserta.namaTim + ' sudah masuk daftar peserta ' + game.nama + '.';

  // Daftar anggota dibuat dengan looping
  let daftarAnggota = '';
  peserta.anggota.forEach(function (nama) {
    daftarAnggota += '<li>' + escapeHTML(nama) + '</li>';
  });

  document.getElementById('modalSuksesRingkasan').innerHTML =
    '<dt>No. peserta</dt><dd>' + formatNomorPeserta(peserta.nomor) + '</dd>' +
    '<dt>Nama tim</dt><dd>' + escapeHTML(peserta.namaTim) + '</dd>' +
    '<dt>Game</dt><dd>' + game.nama + '</dd>' +
    '<dt>Kapten</dt><dd>' + escapeHTML(peserta.namaKapten) + '</dd>' +
    '<dt>Anggota</dt><dd><ol>' + daftarAnggota + '</ol></dd>';

  bukaModal('modalSukses');
}


/* =========================================================
   F. EVENT LISTENER
   ========================================================= */

// Submit form: proses utama registrasi tim
formDaftar.addEventListener('submit', function (event) {
  event.preventDefault(); // cegah halaman reload

  const data = ambilDataForm();

  // Selection: hentikan proses jika ada input yang salah
  if (!validasiForm(data)) {
    tampilkanToast('Pendaftaran belum terkirim. Perbaiki kolom yang ditandai merah.', 'error');

    const inputSalahPertama = formDaftar.querySelector('.is-invalid, #setuju:not(:checked)');
    if (inputSalahPertama) {
      inputSalahPertama.focus();
    }
    return;
  }

  // Semua valid: buat object peserta baru
  const daftarPeserta = ambilPeserta();
  const pesertaBaru = {
    id: Date.now(),                                   // ID unik berdasarkan waktu
    nomor: nomorPesertaBerikutnya(daftarPeserta),
    namaTim: data.namaTim,
    game: data.game,
    namaKapten: data.namaKapten,
    email: data.email,
    whatsapp: data.whatsapp,
    anggota: data.anggota,
    tanggalDaftar: new Date().toISOString()
  };

  // Tambahkan ke array lalu simpan ke LocalStorage
  daftarPeserta.push(pesertaBaru);
  simpanPeserta(daftarPeserta);

  // Notifikasi berhasil
  tampilkanModalSukses(pesertaBaru);
  tampilkanToast('Tim ' + pesertaBaru.namaTim + ' berhasil didaftarkan.', 'sukses');

  // Kosongkan form & perbarui info slot
  formDaftar.reset();
  bersihkanStatusForm();
  isiPilihanGame();
  renderSisaSlot();
});

// Tombol "Kosongkan form": hapus juga tanda error
formDaftar.addEventListener('reset', function () {
  setTimeout(bersihkanStatusForm, 0); // tunggu sampai browser selesai mereset nilai input
});

// Saat pengguna mulai memperbaiki input, pesan error di kolom itu dihilangkan
formDaftar.addEventListener('input', function (event) {
  const input = event.target;

  if (input.classList.contains('is-invalid')) {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    document.getElementById('error-' + input.id).textContent = '';
  }

  if (input.id === 'setuju' && input.checked) {
    document.getElementById('error-setuju').textContent = '';
  }
});


/* =========================================================
   G. JALANKAN SAAT HALAMAN DIMUAT
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  isiPilihanGame();
  pilihGameDariURL();
  renderSisaSlot();
});
