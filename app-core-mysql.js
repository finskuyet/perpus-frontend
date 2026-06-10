// =========================================================================
// APP-CORE.JS — VERSI MYSQL
// Semua data kini tersimpan di MySQL melalui REST API Backend
// Ganti API_BASE_URL sesuai alamat server backend Anda
// =========================================================================

// GANTI URL di bawah dengan URL backend Railway/Render/Fly.io Anda setelah deploy
const API_BASE_URL =
  window.BACKEND_URL || "https://perpus-backend-gamma.vercel.app/api";

// =========================================================================
// 1. UTILITAS: API CLIENT & AUTH TOKEN
// =========================================================================

function getToken() {
  return sessionStorage.getItem("authToken");
}
function setToken(t) {
  sessionStorage.setItem("authToken", t);
}
function clearToken() {
  sessionStorage.removeItem("authToken");
  sessionStorage.removeItem("currentUser");
}
function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem("currentUser"));
  } catch {
    return null;
  }
}
function setCurrentUser(u) {
  sessionStorage.setItem("currentUser", JSON.stringify(u));
}

async function apiRequest(
  endpoint,
  method = "GET",
  body = null,
  requireAuth = true,
) {
  const headers = { "Content-Type": "application/json" };
  if (requireAuth) {
    const token = getToken();
    if (!token) {
      window.location.href = "login.html";
      return null;
    }
    headers["Authorization"] = `Bearer ${token}`;
  }
  try {
    const resp = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Server error");
    return data;
  } catch (err) {
    if (err.message.includes("Failed to fetch")) {
      toastNotify("Tidak dapat terhubung ke server!", "error");
    }
    throw err;
  }
}

// =========================================================================
// 2. UI HELPER
// =========================================================================

function toastNotify(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `fixed bottom-20 right-5 z-[100] transform translate-y-10 opacity-0 transition-all duration-300 p-4 rounded-xl shadow-xl flex items-center gap-3 text-white font-semibold text-sm ${type === "success" ? "bg-teal-600" : "bg-red-600"}`;
  toast.innerHTML = `<span class="material-symbols-outlined">${type === "success" ? "check_circle" : "error"}</span><span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.remove("translate-y-10", "opacity-0"), 50);
  setTimeout(() => {
    toast.classList.add("translate-y-10", "opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function openModal(id) {
  document.getElementById(id)?.classList.remove("hidden");
}
function closeModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}
function showLoading(el) {
  if (el)
    el.innerHTML = `<tr><td colspan="10" class="p-8 text-center text-slate-400 text-sm">Memuat data...</td></tr>`;
}

// =========================================================================
// 3. AUTHENTICATION
// =========================================================================

function togglePasswordVisibility() {
  const p = document.getElementById("password");
  if (p) p.type = p.type === "password" ? "text" : "password";
}

let currentLoginRole = "pengunjung";
let currentRegisterRole = "pengunjung";

function switchLoginRole(role) {
  currentLoginRole = role;
  const tp = document.getElementById("tab-pengunjung"),
    tt = document.getElementById("tab-petugas");
  const title = document.getElementById("login-title"),
    subtitle = document.getElementById("login-subtitle");
  if (tp && tt) {
    tp.className =
      role === "pengunjung"
        ? "flex-1 py-4 text-sm font-bold text-[#002045] border-b-2 border-[#002045] bg-white focus:outline-none"
        : "flex-1 py-4 text-sm font-semibold text-slate-500 hover:bg-slate-100 text-center focus:outline-none";
    tt.className =
      role === "petugas"
        ? "flex-1 py-4 text-sm font-bold text-[#002045] border-b-2 border-[#002045] bg-white focus:outline-none"
        : "flex-1 py-4 text-sm font-semibold text-slate-500 hover:bg-slate-100 text-center focus:outline-none";
  }
  if (title && subtitle) {
    title.style.opacity = "0";
    subtitle.style.opacity = "0";
    setTimeout(() => {
      title.innerText =
        role === "petugas"
          ? "Masuk sebagai Petugas"
          : "Masuk sebagai Pengunjung";
      subtitle.innerText =
        role === "petugas"
          ? "Akses dashboard administrasi perpustakaan"
          : "Akses koleksi buku digital Anda sekarang";
      title.style.opacity = "1";
      subtitle.style.opacity = "1";
    }, 200);
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const pass = document.getElementById("password").value;
  try {
    const data = await apiRequest(
      "/auth/login",
      "POST",
      { email, password: pass, role: currentLoginRole },
      false,
    );
    setToken(data.token);
    setCurrentUser(data.user);
    toastNotify(`Selamat Datang, ${data.user.nama}!`);
    setTimeout(() => {
      if (data.user.role === "petugas")
        window.location.href = "dashboard-admin.html";
      else window.location.href = "dashboard-pengunjung.html";
    }, 1000);
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

function switchRegisterRole(role) {
  currentRegisterRole = role;
  const rp = document.getElementById("reg-tab-pengunjung"),
    rt = document.getElementById("reg-tab-petugas"),
    wc = document.getElementById("wrapper-auth-code");
  if (rp && rt && wc) {
    rp.className =
      role === "pengunjung"
        ? "flex-1 py-4 text-sm font-bold text-[#006a63] border-b-2 border-[#006a63] bg-white focus:outline-none"
        : "flex-1 py-4 text-sm font-semibold text-slate-500 hover:bg-slate-100 text-center focus:outline-none";
    rt.className =
      role === "petugas"
        ? "flex-1 py-4 text-sm font-bold text-[#006a63] border-b-2 border-[#006a63] bg-white focus:outline-none"
        : "flex-1 py-4 text-sm font-semibold text-slate-500 hover:bg-slate-100 text-center focus:outline-none";
    wc.className = role === "petugas" ? "block" : "hidden";
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const nama = document.getElementById("reg-nama").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const kodeOtorisasi = document.getElementById("reg-auth-code")?.value.trim();
  try {
    await apiRequest(
      "/auth/register",
      "POST",
      { nama, email, password, role: currentRegisterRole, kodeOtorisasi },
      false,
    );
    toastNotify("Registrasi Berhasil!");
    setTimeout(() => (window.location.href = "login.html"), 1000);
  } catch (err) {
    toastNotify(err.message, "error");
    if (err.message.includes("otorisasi")) {
      document
        .getElementById("reg-auth-code")
        ?.classList.add("border-red-500", "bg-red-50");
      setTimeout(
        () =>
          document
            .getElementById("reg-auth-code")
            ?.classList.remove("border-red-500", "bg-red-50"),
        2000,
      );
    }
  }
}

// =========================================================================
// 4. LUPA PASSWORD
// =========================================================================

function bukaModalLupaPassword() {
  openModal("modal-lupa-password");
  ["lupa-step-1", "lupa-step-2", "lupa-step-3"].forEach((s, i) => {
    const el = document.getElementById(s);
    if (el) el.classList[i === 0 ? "remove" : "add"]("hidden");
  });
  if (document.getElementById("lupa-email"))
    document.getElementById("lupa-email").value = "";
}

async function prosesCariEmail() {
  const email = document.getElementById("lupa-email").value.trim();
  const role =
    document.querySelector('input[name="lupa-role"]:checked')?.value ||
    "pengunjung";
  try {
    await apiRequest("/auth/cek-email", "POST", { email, role }, false);
    sessionStorage.setItem(
      "lupaPasswordSession",
      JSON.stringify({ email, role }),
    );
    document.getElementById("lupa-step-1").classList.add("hidden");
    document.getElementById("lupa-step-2").classList.remove("hidden");
    if (document.getElementById("info-email-konfirmasi"))
      document.getElementById("info-email-konfirmasi").innerText = email;
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function prosesResetPassword() {
  const passwordBaru = document.getElementById("lupa-password-baru").value;
  const konfirmasi = document.getElementById("lupa-konfirmasi-password").value;
  if (passwordBaru.length < 3) {
    toastNotify("Password minimal 3 karakter!", "error");
    return;
  }
  if (passwordBaru !== konfirmasi) {
    toastNotify("Konfirmasi password tidak cocok!", "error");
    return;
  }
  const sesi = JSON.parse(sessionStorage.getItem("lupaPasswordSession"));
  if (!sesi) return;
  try {
    await apiRequest(
      "/auth/reset-password",
      "POST",
      { email: sesi.email, role: sesi.role, passwordBaru },
      false,
    );
    sessionStorage.removeItem("lupaPasswordSession");
    document.getElementById("lupa-step-2").classList.add("hidden");
    document.getElementById("lupa-step-3").classList.remove("hidden");
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

// =========================================================================
// 5. DASHBOARD PENGUNJUNG
// =========================================================================

let kategoriTerpilih = "Semua";
let koleksiBukuCache = [];
let kategoriBukuCache = [];

async function initDashboardPengunjung() {
  const user = getCurrentUser();
  if (!user || user.role !== "pengunjung") {
    window.location.href = "login.html";
    return;
  }
  const namaEl = document.getElementById("nama-pengunjung-aktif");
  if (namaEl) namaEl.innerText = user.nama;
  // Load avatar
  if (user.avatar) {
    const imgEl = document.getElementById("user-avatar-pic");
    const placeholder = document.getElementById("avatar-placeholder");
    if (imgEl) {
      imgEl.src = user.avatar;
      imgEl.style.display = "block";
    }
    if (placeholder) placeholder.style.display = "none";
  }
  await Promise.all([loadKategori(), loadBukuPengunjung()]);
  renderKategoriPengunjung();
  renderKatalogPengunjungGrid();
  await renderPinjamanSayaBento();
  cekNotifikasiDenda();
}

async function loadKategori() {
  try {
    kategoriBukuCache = await apiRequest("/kategori", "GET", null, false);
  } catch {
    kategoriBukuCache = [];
  }
}

async function loadBukuPengunjung(kategori = null, q = null) {
  try {
    let url = "/buku?";
    if (kategori && kategori !== "Semua")
      url += `kategori=${encodeURIComponent(kategori)}&`;
    if (q) url += `q=${encodeURIComponent(q)}`;
    koleksiBukuCache = await apiRequest(url, "GET", null, false);
  } catch {
    koleksiBukuCache = [];
  }
}

async function gantiFotoProfilPengunjung(inputElement) {
  const file = inputElement.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    toastNotify("Ukuran foto maksimal 2MB!", "error");
    return;
  }
  const reader = new FileReader();
  reader.onload = async function (e) {
    try {
      await apiRequest("/auth/avatar", "POST", { avatar: e.target.result });
      const user = getCurrentUser();
      user.avatar = e.target.result;
      setCurrentUser(user);
      const imgEl = document.getElementById("user-avatar-pic");
      const placeholder = document.getElementById("avatar-placeholder");
      if (imgEl) {
        imgEl.src = e.target.result;
        imgEl.style.display = "block";
      }
      if (placeholder) placeholder.style.display = "none";
      if (document.getElementById("modal-profil-avatar"))
        document.getElementById("modal-profil-avatar").src = e.target.result;
      toastNotify("Foto profil berhasil diperbarui!");
    } catch (err) {
      toastNotify(err.message, "error");
    }
  };
  reader.readAsDataURL(file);
}

function renderKategoriPengunjung() {
  const el =
    document.getElementById("filter-kategori-pengunjung") ||
    document.getElementById("filter-katalog-page");
  if (!el) return;
  let html = `<button onclick="filterKategoriBuku('Semua')" class="flex-shrink-0 flex items-center gap-2 ${kategoriTerpilih === "Semua" ? "bg-[#99efe5] text-[#006f67] font-bold" : "bg-white text-slate-600"} border border-slate-200 px-5 py-2.5 rounded-full text-sm shadow-sm transition-all">Semua</button>`;
  html += kategoriBukuCache
    .map(
      (kat) =>
        `<button onclick="filterKategoriBuku('${kat}')" class="flex-shrink-0 flex items-center gap-2 ${kategoriTerpilih === kat ? "bg-[#99efe5] text-[#006f67] font-bold" : "bg-white text-slate-600"} border border-slate-200 px-5 py-2.5 rounded-full text-sm shadow-sm transition-all">${kat}</button>`,
    )
    .join("");
  el.innerHTML = html;
}

async function filterKategoriBuku(kategori) {
  kategoriTerpilih = kategori;
  renderKategoriPengunjung();
  await loadBukuPengunjung(kategori);
  renderKatalogPengunjungGrid();
}

function renderKatalogPengunjungGrid() {
  const el = document.getElementById("grid-katalog-buku");
  if (!el) return;
  const list = koleksiBukuCache;
  if (list.length === 0) {
    el.innerHTML = `<div class="col-span-full py-8 text-center text-slate-400 text-sm italic">Koleksi buku tidak ditemukan.</div>`;
    return;
  }
  el.innerHTML = list
    .map((b) => {
      const sisa = b.stok - b.terpinjam;
      return `
            <div onclick="bukaDetailBuku('${b.id}')" class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col hover:shadow-md transition-all cursor-pointer group">
                <div class="aspect-[3/4] bg-slate-100 overflow-hidden">
                    <img src="${b.sampul || "https://via.placeholder.com/150x200?text=Buku"}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                </div>
                <div class="p-3">
                    <h4 class="font-bold text-slate-900 text-xs truncate">${b.judul}</h4>
                    <p class="text-[10px] text-slate-500 mb-2 truncate">${b.penulis}</p>
                    <div class="mt-2 flex justify-between items-center pt-2 border-t border-slate-100">
                        <span class="text-[9px] font-bold px-2 py-0.5 rounded-full ${sisa > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}">${sisa > 0 ? "Tersedia" : "Dipinjam"}</span>
                        <span class="text-[9px] text-slate-400 font-medium">${b.kategori || "Umum"}</span>
                    </div>
                </div>
            </div>`;
    })
    .join("");
}

function bukaDetailBuku(id) {
  sessionStorage.setItem("bukuTerpilih", id);
  window.location.href = "detail-buku.html";
}

async function cariBuku() {
  const q = document.getElementById("input-pencarian-katalog")?.value || "";
  await loadBukuPengunjung(
    kategoriTerpilih === "Semua" ? null : kategoriTerpilih,
    q,
  );
  renderKatalogPengunjungGrid();
}

async function pinjamBukuOtomatis(id) {
  try {
    const data = await apiRequest("/sirkulasi/pinjam", "POST", { buku_id: id });
    toastNotify(data.message);
    await loadBukuPengunjung(
      kategoriTerpilih === "Semua" ? null : kategoriTerpilih,
    );
    renderKatalogPengunjungGrid();
    await renderPinjamanSayaBento();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function renderPinjamanSayaBento() {
  const el = document.getElementById("log-pinjaman-pengunjung");
  if (!el) return;
  try {
    const list = await apiRequest("/sirkulasi/saya");
    const aktif = list.filter((s) => !s.tgl_realisasi);
    if (aktif.length === 0) {
      el.innerHTML = `<p class="text-slate-400 text-xs italic text-center py-4">Tidak ada pinjaman aktif.</p>`;
      return;
    }
    const today = new Date();
    el.innerHTML = aktif
      .map((s) => {
        const batas = new Date(s.tgl_kembali);
        const terlambat = today > batas;
        const selisih = Math.ceil(
          Math.abs(today - batas) / (1000 * 60 * 60 * 24),
        );
        return `
            <div class="flex justify-between items-center ${terlambat ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-100"} border p-2.5 rounded-lg text-xs">
                <div>
                    <span class="font-bold text-slate-800 block truncate max-w-[140px]">${s.buku_judul}</span>
                    <span class="text-[10px] ${terlambat ? "text-red-600 font-bold" : "text-amber-700 font-medium"}">
                        ${terlambat ? `⚠ Terlambat ${selisih} hari` : `Batas: ${s.tgl_kembali}`}
                    </span>
                </div>
                <button onclick="kembalikanBukuOtomatis('${s.buku_id}','${s.tgl_pinjam}')" class="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-md shadow-sm transition-colors">Kembalikan</button>
            </div>`;
      })
      .join("");
  } catch {
    el.innerHTML = `<p class="text-slate-400 text-xs italic text-center py-4">Gagal memuat data.</p>`;
  }
}

async function kembalikanBukuOtomatis(buku_id, tgl_pinjam) {
  try {
    const data = await apiRequest("/sirkulasi/kembalikan", "POST", {
      buku_id,
      tgl_pinjam,
    });
    let msg = `Buku berhasil dikembalikan!`;
    if (data.denda > 0)
      msg += ` | Denda: Rp ${data.denda.toLocaleString("id-ID")}`;
    toastNotify(msg);
    await loadBukuPengunjung();
    renderKatalogPengunjungGrid();
    await renderPinjamanSayaBento();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function cekNotifikasiDenda() {
  try {
    const list = await apiRequest("/sirkulasi/saya");
    const today = new Date();
    const terlambat = list.filter(
      (s) => !s.tgl_realisasi && new Date(s.tgl_kembali) < today,
    );
    if (terlambat.length > 0) {
      const totalDenda = terlambat.reduce((acc, s) => {
        const selisih = Math.ceil(
          Math.abs(today - new Date(s.tgl_kembali)) / (1000 * 60 * 60 * 24),
        );
        return acc + selisih * 2000;
      }, 0);
      setTimeout(
        () =>
          toastNotify(
            `⚠ ${terlambat.length} buku terlambat! Denda: Rp ${totalDenda.toLocaleString("id-ID")}`,
            "error",
          ),
        1500,
      );
    }
  } catch {}
}

function logoutPengunjung() {
  clearToken();
  window.location.href = "login.html";
}

// =========================================================================
// 6. PROFIL PENGUNJUNG (MODAL)
// =========================================================================

async function bukaModalProfil() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  const [sirkulasiList] = await Promise.all([apiRequest("/sirkulasi/saya")]);
  const pinjamanAktif = sirkulasiList.filter((s) => !s.tgl_realisasi);
  const riwayat = sirkulasiList.filter((s) => s.tgl_realisasi);
  const today = new Date();
  const avatarSrc = user.avatar || "";
  let modal = document.getElementById("modal-profil-pengunjung");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modal-profil-pengunjung";
    modal.className =
      "fixed inset-0 bg-black/60 z-[200] flex items-end justify-center";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
        <div class="bg-white w-full max-w-lg rounded-t-3xl p-6 pb-10 max-h-[85vh] overflow-y-auto animate-fade-in">
            <div class="flex justify-between items-center mb-5">
                <h2 class="text-lg font-bold text-[#002045]">Profil Saya</h2>
                <button onclick="document.getElementById('modal-profil-pengunjung').remove()" class="material-symbols-outlined text-slate-400 hover:text-slate-700">close</button>
            </div>
            <div class="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-2xl">
                <label for="upload-avatar-profil-modal" class="relative cursor-pointer group">
                    <img id="modal-profil-avatar" src="${avatarSrc}" class="w-16 h-16 rounded-full object-cover border-2 border-teal-400 shadow ${avatarSrc ? "" : "hidden"}"/>
                    <div id="avatar-placeholder-modal" class="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center border-2 border-teal-400 ${avatarSrc ? "hidden" : ""}">
                        <span class="material-symbols-outlined text-teal-500">person</span>
                    </div>
                    <div class="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                        <span class="material-symbols-outlined text-white text-sm">photo_camera</span>
                    </div>
                </label>
                <input type="file" id="upload-avatar-profil-modal" accept="image/*" class="hidden" onchange="gantiFotoProfilPengunjung(this)"/>
                <div>
                    <p class="font-bold text-slate-900 text-base">${user.nama}</p>
                    <p class="text-sm text-slate-500">${user.email}</p>
                    <span class="text-[10px] bg-teal-100 text-teal-700 font-bold px-2 py-0.5 rounded-full">Pengunjung Aktif</span>
                </div>
            </div>
            <div class="mb-5">
                <button onclick="toggleGantiPassword()" class="w-full flex justify-between items-center text-sm font-bold text-slate-700 bg-slate-50 px-4 py-3 rounded-xl hover:bg-slate-100 transition-all">
                    <span class="flex items-center gap-2"><span class="material-symbols-outlined text-sm">lock_reset</span> Ganti Password</span>
                    <span class="material-symbols-outlined text-sm" id="icon-toggle-pass">expand_more</span>
                </button>
                <div id="wrapper-ganti-password" class="hidden mt-3 space-y-2 px-1">
                    <input type="password" id="pass-lama" placeholder="Password Lama" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-400"/>
                    <input type="password" id="pass-baru" placeholder="Password Baru" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-400"/>
                    <input type="password" id="pass-konfirmasi" placeholder="Konfirmasi Password Baru" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-400"/>
                    <button onclick="prosesGantiPassword()" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 rounded-lg text-sm transition-all">Simpan Password Baru</button>
                </div>
            </div>
            <div class="mb-4">
                <h3 class="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><span class="material-symbols-outlined text-amber-500 text-sm">bookmark</span>Pinjaman Aktif (${pinjamanAktif.length})</h3>
                ${
                  pinjamanAktif.length === 0
                    ? `<p class="text-xs text-slate-400 italic text-center py-3">Tidak ada pinjaman aktif.</p>`
                    : pinjamanAktif
                        .map((s) => {
                          const batas = new Date(s.tgl_kembali),
                            terlambat = today > batas;
                          const selisih = Math.ceil(
                            Math.abs(today - batas) / (1000 * 60 * 60 * 24),
                          );
                          return `<div class="flex justify-between items-center ${terlambat ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-100"} border p-3 rounded-lg text-xs mb-2">
                            <div><span class="font-bold text-slate-800">${s.buku_judul}</span>
                            <span class="block text-[10px] ${terlambat ? "text-red-600 font-bold" : "text-slate-500"}">${terlambat ? `⚠ Terlambat ${selisih} hari · Denda: Rp ${(selisih * 2000).toLocaleString("id-ID")}` : `Batas: ${s.tgl_kembali}`}</span></div>
                        </div>`;
                        })
                        .join("")
                }
            </div>
            <div>
                <h3 class="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><span class="material-symbols-outlined text-teal-500 text-sm">history</span>Riwayat Pinjaman (${riwayat.length})</h3>
                ${
                  riwayat.length === 0
                    ? `<p class="text-xs text-slate-400 italic text-center py-3">Belum ada riwayat.</p>`
                    : riwayat
                        .slice()
                        .reverse()
                        .slice(0, 5)
                        .map(
                          (
                            s,
                          ) => `<div class="flex justify-between items-center bg-slate-50 p-3 rounded-lg text-xs mb-2 border border-slate-100">
                        <span class="font-bold text-slate-700">${s.buku_judul}</span>
                        <span class="text-slate-400">Kembali: ${s.tgl_realisasi}</span>
                    </div>`,
                        )
                        .join("")
                }
            </div>
            <button onclick="logoutPengunjung()" class="w-full mt-5 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3 rounded-xl text-sm transition-all">
                <span class="material-symbols-outlined text-sm">logout</span> Keluar Akun
            </button>
        </div>`;
}

function toggleGantiPassword() {
  const w = document.getElementById("wrapper-ganti-password");
  const icon = document.getElementById("icon-toggle-pass");
  if (w.classList.contains("hidden")) {
    w.classList.remove("hidden");
    icon.innerText = "expand_less";
  } else {
    w.classList.add("hidden");
    icon.innerText = "expand_more";
  }
}

async function prosesGantiPassword() {
  const passwordLama = document.getElementById("pass-lama").value;
  const passwordBaru = document.getElementById("pass-baru").value;
  const konfirmasi = document.getElementById("pass-konfirmasi").value;
  if (passwordBaru.length < 3) {
    toastNotify("Password minimal 3 karakter!", "error");
    return;
  }
  if (passwordBaru !== konfirmasi) {
    toastNotify("Konfirmasi password tidak cocok!", "error");
    return;
  }
  try {
    await apiRequest("/auth/ganti-password", "POST", {
      passwordLama,
      passwordBaru,
    });
    toastNotify("Password berhasil diperbarui!");
    toggleGantiPassword();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

// =========================================================================
// 7. DETAIL BUKU (Halaman detail-buku.html)
// =========================================================================

async function initDetailBuku() {
  const id = sessionStorage.getItem("bukuTerpilih");
  if (!id) {
    window.location.href = "dashboard-pengunjung.html";
    return;
  }
  try {
    const b = await apiRequest(`/buku/${id}`, "GET", null, false);
    const sisa = b.stok - b.terpinjam;
    // Isi elemen halaman detail
    const els = {
      "detail-sampul": (el) => {
        el.src = b.sampul || "https://via.placeholder.com/200x280?text=Buku";
      },
      "detail-judul": (el) => {
        el.innerText = b.judul;
      },
      "detail-penulis": (el) => {
        el.innerText = b.penulis;
      },
      "detail-kategori": (el) => {
        el.innerText = b.kategori || "Umum";
      },
      "detail-isbn": (el) => {
        el.innerText = b.isbn || "-";
      },
      "detail-penerbit": (el) => {
        el.innerText = b.penerbit || "-";
      },
      "detail-halaman": (el) => {
        el.innerText = b.halaman ? `${b.halaman} hal` : "-";
      },
      "detail-lokasi": (el) => {
        el.innerText = b.lokasi || "-";
      },
      "detail-stok": (el) => {
        el.innerText = `${sisa} / ${b.stok}`;
      },
      "detail-sinopsis": (el) => {
        el.innerText = b.sinopsis || "Tidak ada sinopsis.";
      },
      "detail-status": (el) => {
        el.innerText = sisa > 0 ? "Tersedia" : "Dipinjam";
        el.className = `px-3 py-1 rounded-full text-xs font-bold ${sisa > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`;
      },
    };
    Object.entries(els).forEach(([id, fn]) => {
      const el = document.getElementById(id);
      if (el) fn(el);
    });
    const btnPinjam = document.getElementById("btn-pinjam-buku");
    if (btnPinjam) {
      if (sisa > 0) btnPinjam.onclick = () => pinjamBukuOtomatis(b.id);
      else {
        btnPinjam.disabled = true;
        btnPinjam.innerText = "Stok Habis";
        btnPinjam.className += " opacity-50 cursor-not-allowed";
      }
    }
  } catch (err) {
    toastNotify("Gagal memuat detail buku", "error");
  }
}

// =========================================================================
// 8. KATALOG PAGE
// =========================================================================

async function initKatalogPage() {
  await Promise.all([loadKategori(), loadBukuPengunjung()]);
  renderKategoriPengunjung();
  renderKatalogPengunjungGrid();
}

// =========================================================================
// 9. DASHBOARD ADMIN
// =========================================================================

let daftarAnggotaCache = [];
let logSirkulasiCache = [];

async function initDashboardAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== "petugas") {
    window.location.href = "login.html";
    return;
  }
  // Load avatar admin
  if (user.avatar) {
    const imgEl = document.getElementById("avatar-admin-pic");
    const placeholder = document.getElementById("avatar-admin-placeholder");
    if (imgEl) {
      imgEl.src = user.avatar;
      imgEl.style.display = "block";
    }
    if (placeholder) placeholder.style.display = "none";
  }
  await Promise.all([
    loadKategori(),
    loadBukuAdmin(),
    loadAnggota(),
    loadSirkulasi(),
  ]);
  renderDashboardStats();
  renderBuku();
  renderAdminKatalogPreviewGrid();
  renderAnggota();
  renderSirkulasi();
  renderKategoriAdmin();
  cekNotifikasiDendaAdmin();
  // Populate selects
  populateSelectMember();
  populateSelectBuku();
}

async function loadBukuAdmin() {
  try {
    koleksiBukuCache = await apiRequest("/buku", "GET", null, false);
  } catch {
    koleksiBukuCache = [];
  }
}

async function loadAnggota() {
  try {
    daftarAnggotaCache = await apiRequest("/anggota");
  } catch {
    daftarAnggotaCache = [];
  }
}

async function loadSirkulasi() {
  try {
    logSirkulasiCache = await apiRequest("/sirkulasi");
  } catch {
    logSirkulasiCache = [];
  }
}

async function renderDashboardStats() {
  try {
    const stats = await apiRequest("/dashboard/stats");
    if (document.getElementById("stat-total-buku"))
      document.getElementById("stat-total-buku").innerText = stats.totalBuku;
    if (document.getElementById("stat-total-anggota"))
      document.getElementById("stat-total-anggota").innerText =
        stats.totalAnggota;
    if (document.getElementById("stat-total-dipinjam"))
      document.getElementById("stat-total-dipinjam").innerText =
        stats.totalPinjaman;
    const today = new Date();
    let denda = 0;
    logSirkulasiCache.forEach((s) => {
      const b = new Date(s.tgl_kembali),
        r = s.tgl_realisasi ? new Date(s.tgl_realisasi) : today;
      if (r > b)
        denda += Math.ceil(Math.abs(r - b) / (1000 * 60 * 60 * 24)) * 2000;
    });
    if (document.getElementById("stat-total-denda"))
      document.getElementById("stat-total-denda").innerText =
        `Rp ${denda.toLocaleString("id-ID")}`;
    const feeds = document.getElementById("live-activity-feeds");
    if (feeds)
      feeds.innerHTML = (stats.recentActivity || [])
        .map(
          (s) =>
            `<div class="text-xs p-2 border-b border-slate-100"><strong>${s.member_nama}</strong> ${s.tgl_realisasi ? "mengembalikan" : "meminjam"} <span class="italic text-teal-700">"${s.buku_judul}"</span></div>`,
        )
        .join("");
  } catch {}
}

function renderKategoriAdmin() {
  const wrapper = document.getElementById("wrapper-kategori-list");
  const selectBuku = document.getElementById("input-kategori-select");
  if (!wrapper) return;
  wrapper.innerHTML = kategoriBukuCache
    .map(
      (kat) => `
        <span class="inline-flex items-center gap-1.5 bg-slate-100 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
            ${kat}
            <button onclick="hapusKategori('${kat}')" class="material-symbols-outlined text-xs text-red-500 hover:text-red-700 font-bold">close</button>
        </span>`,
    )
    .join("");
  if (selectBuku) {
    selectBuku.innerHTML =
      `<option value="">Pilih Kategori...</option>` +
      kategoriBukuCache
        .map((k) => `<option value="${k}">${k}</option>`)
        .join("");
  }
}

async function tambahKategoriBaru() {
  const input = document.getElementById("input-nama-kategori");
  const nama = input?.value.trim();
  if (!nama) return;
  try {
    await apiRequest("/kategori", "POST", { nama });
    await loadKategori();
    input.value = "";
    toastNotify("Kategori berhasil ditambahkan!");
    renderKategoriAdmin();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function hapusKategori(nama) {
  try {
    await apiRequest(`/kategori/${encodeURIComponent(nama)}`, "DELETE");
    await loadKategori();
    toastNotify("Kategori berhasil dihapus!");
    renderKategoriAdmin();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

function renderBuku() {
  const el = document.getElementById("table-buku-body");
  if (!el) return;
  el.innerHTML = koleksiBukuCache
    .map((b) => {
      const imgSrc = b.sampul || "https://via.placeholder.com/80x112?text=Buku";
      return `
            <tr class="border-b text-sm hover:bg-slate-50 transition-colors">
                <td class="p-4"><img src="${imgSrc}" class="w-10 h-14 object-cover rounded shadow-sm border"/></td>
                <td class="p-4 font-mono text-xs">${b.id}</td>
                <td class="p-4 font-bold">${b.judul}</td>
                <td class="p-4 text-slate-600">${b.penulis}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-xs font-semibold">${b.kategori || "Umum"}</span></td>
                <td class="p-4 font-semibold">${b.stok - b.terpinjam} / ${b.stok} Unit</td>
                <td class="p-4"><span class="px-2 py-0.5 text-xs font-bold rounded-full ${b.stok - b.terpinjam > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}">${b.stok - b.terpinjam > 0 ? "Tersedia" : "Habis"}</span></td>
                <td class="p-4 text-center flex gap-2 justify-center">
                    <button onclick="bukaModalEditBuku('${b.id}')" class="text-blue-600 font-bold hover:underline text-xs">Edit</button>
                    <button onclick="hapusBuku('${b.id}')" class="text-red-600 font-bold hover:underline text-xs">Hapus</button>
                </td>
            </tr>`;
    })
    .join("");
}

function renderAdminKatalogPreviewGrid() {
  const el = document.getElementById("admin-catalog-preview-grid");
  if (!el) return;
  el.innerHTML = koleksiBukuCache
    .map((b) => {
      const sisa = b.stok - b.terpinjam;
      return `
            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between p-1">
                <div class="aspect-[3/4] bg-slate-100 relative overflow-hidden flex items-center justify-center rounded-lg">
                    <img alt="Book Cover" class="w-full h-full object-cover" src="${b.sampul || "https://via.placeholder.com/150x200?text=Buku"}"/>
                </div>
                <div class="p-2 space-y-0.5">
                    <h4 class="font-bold text-slate-900 text-xs truncate">${b.judul}</h4>
                    <p class="text-[10px] text-slate-500 truncate">${b.penulis}</p>
                    <div class="flex justify-between items-center pt-1 text-[9px] text-slate-400">
                        <span>Stok: ${sisa}/${b.stok}</span>
                        <span class="font-semibold font-mono">${b.kategori}</span>
                    </div>
                </div>
            </div>`;
    })
    .join("");
}

async function submitBuku(e) {
  e.preventDefault();
  const fileInput = document.getElementById("input-sampul-buku");
  const getSampul = () =>
    new Promise((resolve) => {
      if (fileInput.files[0]) {
        const r = new FileReader();
        r.onload = (ev) => resolve(ev.target.result);
        r.readAsDataURL(fileInput.files[0]);
      } else resolve("");
    });
  try {
    const sampul = await getSampul();
    await apiRequest("/buku", "POST", {
      judul: document.getElementById("input-judul").value,
      penulis: document.getElementById("input-penulis").value,
      kategori: document.getElementById("input-kategori-select").value,
      stok: parseInt(document.getElementById("input-stok").value),
      sampul,
      isbn: document.getElementById("input-isbn")?.value || "",
      penerbit: document.getElementById("input-penerbit")?.value || "",
      halaman: document.getElementById("input-halaman")?.value || 0,
      lokasi: document.getElementById("input-lokasi")?.value || "",
      sinopsis: document.getElementById("input-sinopsis")?.value || "",
    });
    await loadBukuAdmin();
    closeModal("modal-buku");
    document.getElementById("form-buku")?.reset();
    toastNotify("Buku berhasil disimpan!");
    renderBuku();
    renderAdminKatalogPreviewGrid();
    renderDashboardStats();
    populateSelectBuku();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

function bukaModalEditBuku(id) {
  const b = koleksiBukuCache.find((x) => x.id === id);
  if (!b) return;
  let modal = document.getElementById("modal-edit-buku");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modal-edit-buku";
    modal.className =
      "fixed inset-0 bg-black/50 z-50 flex items-center justify-center overflow-y-auto pt-20";
    document.body.appendChild(modal);
  }
  const kOpts = kategoriBukuCache
    .map(
      (k) =>
        `<option value="${k}" ${k === b.kategori ? "selected" : ""}>${k}</option>`,
    )
    .join("");
  modal.innerHTML = `
        <div class="bg-white rounded-xl w-full max-w-lg p-6 border shadow-xl mx-4">
            <h3 class="text-lg font-bold text-primary mb-4">Edit Buku: ${b.judul}</h3>
            <div class="space-y-3">
                <input type="file" id="edit-sampul-buku" accept="image/*" class="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#002045]"/>
                <input type="text" id="edit-judul" value="${b.judul}" placeholder="Judul Buku" required class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                <input type="text" id="edit-penulis" value="${b.penulis}" placeholder="Nama Penulis" required class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                <select id="edit-kategori" class="w-full border-slate-300 rounded-lg p-2.5 bg-white">${kOpts}</select>
                <div class="grid grid-cols-2 gap-2">
                    <input type="text" id="edit-isbn" value="${b.isbn || ""}" placeholder="ISBN" class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                    <input type="text" id="edit-penerbit" value="${b.penerbit || ""}" placeholder="Penerbit" class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <input type="number" id="edit-halaman" value="${b.halaman || ""}" placeholder="Jumlah Halaman" class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                    <input type="text" id="edit-lokasi" value="${b.lokasi || ""}" placeholder="Lokasi Rak" class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                </div>
                <input type="number" id="edit-stok" value="${b.stok}" placeholder="Stok" min="1" required class="w-full border-slate-300 rounded-lg p-2.5 bg-white"/>
                <textarea id="edit-sinopsis" placeholder="Sinopsis..." class="w-full border-slate-300 rounded-lg p-2.5 bg-white h-20">${b.sinopsis || ""}</textarea>
                <div class="flex justify-end gap-2 pt-2">
                    <button onclick="document.getElementById('modal-edit-buku').remove()" class="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold">Batal</button>
                    <button onclick="simpanEditBuku('${b.id}')" class="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold shadow-sm">Simpan Perubahan</button>
                </div>
            </div>
        </div>`;
}

async function simpanEditBuku(id) {
  const fileInput = document.getElementById("edit-sampul-buku");
  const getSampul = () =>
    new Promise((resolve) => {
      if (fileInput.files[0]) {
        const r = new FileReader();
        r.onload = (ev) => resolve(ev.target.result);
        r.readAsDataURL(fileInput.files[0]);
      } else resolve(undefined); // undefined = jangan update sampul
    });
  try {
    const sampul = await getSampul();
    const body = {
      judul: document.getElementById("edit-judul").value,
      penulis: document.getElementById("edit-penulis").value,
      kategori: document.getElementById("edit-kategori").value,
      stok: parseInt(document.getElementById("edit-stok").value),
      isbn: document.getElementById("edit-isbn").value,
      penerbit: document.getElementById("edit-penerbit").value,
      halaman: document.getElementById("edit-halaman").value,
      lokasi: document.getElementById("edit-lokasi").value,
      sinopsis: document.getElementById("edit-sinopsis").value,
    };
    if (sampul !== undefined) body.sampul = sampul;
    await apiRequest(`/buku/${id}`, "PUT", body);
    await loadBukuAdmin();
    document.getElementById("modal-edit-buku")?.remove();
    toastNotify("Buku berhasil diperbarui!");
    renderBuku();
    renderAdminKatalogPreviewGrid();
    renderDashboardStats();
    populateSelectBuku();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function hapusBuku(id) {
  if (!confirm("Yakin ingin menghapus buku ini?")) return;
  try {
    await apiRequest(`/buku/${id}`, "DELETE");
    await loadBukuAdmin();
    toastNotify("Buku dihapus!", "error");
    renderBuku();
    renderAdminKatalogPreviewGrid();
    renderDashboardStats();
    populateSelectBuku();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

function renderAnggota() {
  const el = document.getElementById("table-anggota-body");
  if (!el) return;
  el.innerHTML = daftarAnggotaCache
    .map((m) => {
      const riwayat = logSirkulasiCache.filter((s) => s.member_nama === m.nama);
      const aktif = riwayat.filter((s) => !s.tgl_realisasi).length;
      return `
        <tr class="border-b text-sm hover:bg-slate-50">
            <td class="p-4 font-mono text-xs">${m.member_id || "-"}</td>
            <td class="p-4 font-bold">${m.nama}</td>
            <td class="p-4">${m.email}</td>
            <td class="p-4 text-center">
                <span class="text-xs ${aktif > 0 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"} font-bold px-2 py-0.5 rounded-full">${aktif} aktif</span>
            </td>
            <td class="p-4 text-center flex gap-2 justify-center">
                <button onclick="bukaDetailAnggota(${m.id})" class="text-teal-600 font-bold hover:underline text-xs">Detail</button>
                <button onclick="hapusAnggota(${m.id})" class="text-red-600 font-bold hover:underline text-xs">Hapus</button>
            </td>
        </tr>`;
    })
    .join("");
}

function bukaDetailAnggota(id) {
  const m = daftarAnggotaCache.find((x) => x.id === id);
  if (!m) return;
  const riwayat = logSirkulasiCache.filter((s) => s.member_nama === m.nama);
  const aktif = riwayat.filter((s) => !s.tgl_realisasi);
  const selesai = riwayat.filter((s) => s.tgl_realisasi);
  const today = new Date();
  let modal = document.getElementById("modal-detail-anggota");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modal-detail-anggota";
    modal.className =
      "fixed inset-0 bg-black/50 z-50 flex items-center justify-center overflow-y-auto pt-20";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
        <div class="bg-white rounded-xl w-full max-w-lg p-6 border shadow-xl mx-4 max-h-[80vh] overflow-y-auto">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-bold text-primary">Detail Anggota</h3>
                <button onclick="document.getElementById('modal-detail-anggota').remove()" class="material-symbols-outlined text-slate-400">close</button>
            </div>
            <div class="bg-slate-50 p-4 rounded-xl mb-4">
                <p class="font-bold text-slate-900 text-base">${m.nama}</p>
                <p class="text-sm text-slate-500">${m.email}</p>
                <p class="text-xs text-slate-400 font-mono mt-1">${m.member_id || "-"}</p>
            </div>
            <h4 class="text-sm font-bold text-amber-700 mb-2">Pinjaman Aktif (${aktif.length})</h4>
            ${
              aktif.length === 0
                ? `<p class="text-xs text-slate-400 italic mb-4">Tidak ada pinjaman aktif.</p>`
                : aktif
                    .map((s) => {
                      const batas = new Date(s.tgl_kembali),
                        terlambat = today > batas;
                      const selisih = Math.ceil(
                        Math.abs(today - batas) / (1000 * 60 * 60 * 24),
                      );
                      return `<div class="${terlambat ? "bg-red-50 border-red-200" : "bg-white border-slate-200"} border rounded-lg p-3 mb-2 text-xs">
                        <p class="font-bold">${s.buku_judul}</p>
                        <p class="${terlambat ? "text-red-600 font-bold" : "text-slate-500"}">${terlambat ? `⚠ Terlambat ${selisih} hari · Denda: Rp ${(selisih * 2000).toLocaleString("id-ID")}` : `Batas: ${s.tgl_kembali}`}</p>
                    </div>`;
                    })
                    .join("")
            }
            <h4 class="text-sm font-bold text-teal-700 mb-2 mt-4">Riwayat Selesai (${selesai.length})</h4>
            ${
              selesai.length === 0
                ? `<p class="text-xs text-slate-400 italic">Belum ada riwayat.</p>`
                : selesai
                    .slice()
                    .reverse()
                    .slice(0, 5)
                    .map(
                      (
                        s,
                      ) => `<div class="bg-white border border-slate-200 rounded-lg p-3 mb-2 text-xs flex justify-between">
                    <span class="font-bold text-slate-700">${s.buku_judul}</span>
                    <span class="text-slate-400">Kembali: ${s.tgl_realisasi}</span>
                </div>`,
                    )
                    .join("")
            }
        </div>`;
}

async function submitAnggota(e) {
  e.preventDefault();
  const nama = document.getElementById("input-nama-member").value;
  const email = document.getElementById("input-email-member").value;
  try {
    await apiRequest("/anggota", "POST", { nama, email });
    await loadAnggota();
    closeModal("modal-anggota");
    document.getElementById("form-anggota")?.reset();
    toastNotify("Member baru terdaftar!");
    renderAnggota();
    renderDashboardStats();
    populateSelectMember();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function hapusAnggota(id) {
  if (!confirm("Yakin ingin menghapus anggota ini?")) return;
  try {
    await apiRequest(`/anggota/${id}`, "DELETE");
    await loadAnggota();
    renderAnggota();
    renderDashboardStats();
    populateSelectMember();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

function renderSirkulasi() {
  const el = document.getElementById("table-sirkulasi-body");
  if (!el) return;
  const today = new Date();
  el.innerHTML = logSirkulasiCache
    .map((s) => {
      const batas = new Date(s.tgl_kembali);
      const realisasi = s.tgl_realisasi ? new Date(s.tgl_realisasi) : today;
      const terlambat = realisasi > batas;
      const selisih = terlambat
        ? Math.ceil(Math.abs(realisasi - batas) / (1000 * 60 * 60 * 24))
        : 0;
      const denda = s.denda || selisih * 2000;
      return `
            <tr class="border-b text-sm ${!s.tgl_realisasi && terlambat ? "bg-red-50" : "hover:bg-slate-50"} transition-colors">
                <td class="p-4 font-bold">${s.member_nama}</td>
                <td class="p-4 italic">${s.buku_judul}</td>
                <td class="p-4 text-xs">${s.tgl_pinjam}</td>
                <td class="p-4 text-xs ${!s.tgl_realisasi && terlambat ? "text-red-600 font-bold" : ""}">${s.tgl_kembali}</td>
                <td class="p-4 font-bold text-xs">
                    ${
                      s.tgl_realisasi
                        ? `<span class="bg-green-100 text-green-700 px-2 py-0.5 rounded">${s.tgl_realisasi}</span>`
                        : `<div class="flex items-center gap-2">
                            <span class="bg-amber-50 text-amber-600 px-2 py-0.5 rounded">${terlambat ? "⚠ Terlambat" : "Dipinjam"}</span>
                            <button onclick="prosesKembalikanAdmin(${s.id})" class="bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm transition-colors">Kembalikan</button>
                           </div>`
                    }
                </td>
                <td class="p-4 text-right font-mono font-bold ${denda > 0 ? "text-red-600" : "text-emerald-600"}">Rp ${denda.toLocaleString("id-ID")}</td>
            </tr>`;
    })
    .join("");
}

async function prosesKembalikanAdmin(sirkulasiId) {
  try {
    const data = await apiRequest("/sirkulasi/kembalikan-admin", "POST", {
      sirkulasi_id: sirkulasiId,
    });
    toastNotify(data.message);
    await loadSirkulasi();
    await loadBukuAdmin();
    renderSirkulasi();
    renderDashboardStats();
    renderBuku();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function submitSirkulasi(e) {
  e.preventDefault();
  try {
    await apiRequest("/sirkulasi/manual", "POST", {
      member_nama: document.getElementById("select-member").value,
      buku_judul: document.getElementById("select-buku").value,
      tgl_pinjam: document.getElementById("input-tgl-pinjam").value,
      tgl_kembali: document.getElementById("input-tgl-kembali").value,
      tgl_realisasi:
        document.getElementById("input-tgl-realisasi").value || null,
    });
    await loadSirkulasi();
    closeModal("modal-sirkulasi");
    document.getElementById("form-sirkulasi")?.reset();
    toastNotify("Transaksi manual diproses!");
    renderSirkulasi();
    renderDashboardStats();
  } catch (err) {
    toastNotify(err.message, "error");
  }
}

async function prosesGantiFotoProfil(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    toastNotify("Maksimal ukuran gambar 2MB!", "error");
    return;
  }
  const reader = new FileReader();
  reader.onload = async function (e) {
    try {
      await apiRequest("/auth/avatar", "POST", { avatar: e.target.result });
      const user = getCurrentUser();
      user.avatar = e.target.result;
      setCurrentUser(user);
      const imgEl = document.getElementById("avatar-admin-pic");
      const placeholder = document.getElementById("avatar-admin-placeholder");
      if (imgEl) {
        imgEl.src = e.target.result;
        imgEl.style.display = "block";
      }
      if (placeholder) placeholder.style.display = "none";
      toastNotify("Foto profil berhasil diperbarui!");
    } catch (err) {
      toastNotify(err.message, "error");
    }
  };
  reader.readAsDataURL(file);
}

function populateSelectMember() {
  const el = document.getElementById("select-member");
  if (!el) return;
  el.innerHTML =
    `<option value="">Pilih Anggota...</option>` +
    daftarAnggotaCache
      .map((m) => `<option value="${m.nama}">${m.nama}</option>`)
      .join("");
}

function populateSelectBuku() {
  const el = document.getElementById("select-buku");
  if (!el) return;
  el.innerHTML =
    `<option value="">Pilih Buku...</option>` +
    koleksiBukuCache
      .map((b) => `<option value="${b.judul}">${b.judul}</option>`)
      .join("");
}

function cekNotifikasiDendaAdmin() {
  const today = new Date();
  const terlambat = logSirkulasiCache.filter(
    (s) => !s.tgl_realisasi && new Date(s.tgl_kembali) < today,
  );
  if (terlambat.length > 0)
    setTimeout(
      () =>
        toastNotify(
          `⚠ ${terlambat.length} buku melewati batas pengembalian!`,
          "error",
        ),
      1500,
    );
}

function switchTab(id) {
  document
    .querySelectorAll(".tab-content")
    .forEach((t) => t.classList.add("hidden"));
  document.getElementById(id)?.classList.remove("hidden");
  document
    .querySelectorAll(".sidebar-btn")
    .forEach((b) => b.classList.remove("sidebar-active"));
  document.getElementById(`btn-${id}`)?.classList.add("sidebar-active");
  if (id === "tab-buku") {
    renderBuku();
    renderAdminKatalogPreviewGrid();
  }
  if (id === "tab-kategori") renderKategoriAdmin();
  if (id === "tab-anggota") renderAnggota();
  if (id === "tab-sirkulasi") renderSirkulasi();
  renderDashboardStats();
}

function logoutAdmin() {
  clearToken();
  window.location.href = "login.html";
}

// =========================================================================
// 10. AUTO-INIT berdasarkan halaman yang sedang aktif
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
  const page = window.location.pathname.split("/").pop();
  if (page === "dashboard-pengunjung.html" || page === "")
    initDashboardPengunjung();
  if (page === "dashboard-admin.html") initDashboardAdmin();
  if (page === "detail-buku.html") initDetailBuku();
  if (page === "katalog.html") initKatalogPage();
});
