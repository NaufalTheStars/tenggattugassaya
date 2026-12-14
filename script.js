"use strict";

/* ============ Materi 4: Class, object, constructor, method ============ */
class Tugas {
  constructor(judul, prioritas, deadline, id = null, selesai = false) {
    // Materi 8: validasi dengan exception
    if (!judul || judul.trim() === "") {
      throw new Error("Judul tugas tidak boleh kosong.");
    }
    if (!["tinggi", "sedang", "rendah"].includes(prioritas)) {
      throw new Error("Prioritas tidak valid.");
    }
    const tgl = new Date(deadline);
    if (!deadline || isNaN(tgl.getTime())) {
      throw new Error("Deadline belum diisi atau tidak valid.");
    }
    this.id = id ?? Date.now() + Math.floor(Math.random() * 1000);
    this.judul = judul.trim();
    this.prioritas = prioritas;
    this.deadline = deadline; // format YYYY-MM-DD
    this.selesai = selesai;
  }

  tandaiSelesai() { this.selesai = !this.selesai; }

  cekTerlambat() {
    const batas = new Date(this.deadline + "T23:59:59");
    return !this.selesai && batas < new Date();
  }

  sisaHari() {
    const hariIni = new Date(new Date().toDateString());
    return Math.round((new Date(this.deadline + "T00:00:00") - hariIni) / 86400000);
  }

  jenis() { return "umum"; }
  info() { return "Tugas umum"; }

  toJSON() {
    return { jenis: this.jenis(), id: this.id, judul: this.judul, prioritas: this.prioritas,
             deadline: this.deadline, selesai: this.selesai, detail: this.detail ?? "" };
  }
}

/* ============ Materi 6 dan 7: Inheritance dan overriding ============ */
class TugasKuliah extends Tugas {
  constructor(judul, prioritas, deadline, matkul, id, selesai) {
    super(judul, prioritas, deadline, id, selesai);
    this.detail = (matkul || "").trim();
  }
  jenis() { return "kuliah"; }
  info() { return this.detail ? "Kuliah: " + this.detail : "Tugas kuliah"; }
}

class TugasKerja extends Tugas {
  constructor(judul, prioritas, deadline, klien, id, selesai) {
    super(judul, prioritas, deadline, id, selesai);
    this.detail = (klien || "").trim();
  }
  jenis() { return "kerja"; }
  info() { return this.detail ? "Kerja: " + this.detail : "Tugas kerja"; }
}

/* ============ Materi 5: Mengelola class ============ */
class DaftarTugas {
  constructor(kunci) {
    this.kunci = kunci;
    this.items = [];
  }

  static buat(jenis, judul, prioritas, deadline, detail) {
    if (jenis === "kuliah") return new TugasKuliah(judul, prioritas, deadline, detail);
    if (jenis === "kerja") return new TugasKerja(judul, prioritas, deadline, detail);
    return new Tugas(judul, prioritas, deadline);
  }

  tambah(tugas) { this.items.push(tugas); this.simpan(); }

  hapus(id) { this.items = this.items.filter(t => t.id !== id); this.simpan(); }

  toggle(id) {
    const t = this.items.find(x => x.id === id);
    if (t) { t.tandaiSelesai(); this.simpan(); }
  }

  urut() {
    const bobot = { tinggi: 0, sedang: 1, rendah: 2 };
    return [...this.items].sort((a, b) =>
      a.selesai - b.selesai ||
      a.deadline.localeCompare(b.deadline) ||
      bobot[a.prioritas] - bobot[b.prioritas]);
  }

  saring(mode) {
    const data = this.urut();
    if (mode === "aktif") return data.filter(t => !t.selesai);
    if (mode === "selesai") return data.filter(t => t.selesai);
    if (mode === "terlambat") return data.filter(t => t.cekTerlambat());
    return data;
  }

  simpan() {
    try {
      localStorage.setItem(this.kunci, JSON.stringify(this.items));
    } catch (e) {
      console.warn("Gagal menyimpan data:", e);
    }
  }

  muat() {
    try {
      const mentah = JSON.parse(localStorage.getItem(this.kunci) || "[]");
      this.items = mentah.map(d => {
        if (d.jenis === "kuliah") return new TugasKuliah(d.judul, d.prioritas, d.deadline, d.detail, d.id, d.selesai);
        if (d.jenis === "kerja") return new TugasKerja(d.judul, d.prioritas, d.deadline, d.detail, d.id, d.selesai);
        return new Tugas(d.judul, d.prioritas, d.deadline, d.id, d.selesai);
      });
    } catch (e) {
      console.warn("Data tersimpan tidak bisa dibaca, memulai dari kosong.", e);
      this.items = [];
    }
  }
}

/* ============ Antarmuka ============ */
const daftar = new DaftarTugas("tenggatku.tugas");
daftar.muat();
let modeFilter = "semua";

const $ = id => document.getElementById(id);
const hari = n => n === 0 ? "hari ini" : n === 1 ? "besok" : n > 1 ? n + " hari lagi" : Math.abs(n) + " hari lalu";
const format = s => new Date(s + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

function tampil() {
  const ul = $("daftar");
  ul.replaceChildren();
  const data = daftar.saring(modeFilter);
  $("kosong").hidden = data.length > 0;

  data.forEach(t => {
    const li = document.createElement("li");
    li.className = t.prioritas + (t.selesai ? " done" : "");

    const cek = document.createElement("input");
    cek.type = "checkbox";
    cek.checked = t.selesai;
    cek.setAttribute("aria-label", "Tandai selesai: " + t.judul);
    cek.addEventListener("change", () => { daftar.toggle(t.id); tampil(); });

    const isi = document.createElement("div");
    isi.className = "isi";
    const judul = document.createElement("div");
    judul.className = "judul";
    judul.textContent = t.judul;
    if (t.cekTerlambat()) {
      const tag = document.createElement("span");
      tag.className = "tag telat";
      tag.textContent = "Terlambat";
      judul.append(tag);
    }
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = t.info() + " | Prioritas " + t.prioritas + " | " + format(t.deadline) +
      (t.selesai ? "" : " (" + hari(t.sisaHari()) + ")");
    isi.append(judul, meta);

    const del = document.createElement("button");
    del.className = "hapus";
    del.textContent = "Hapus";
    del.addEventListener("click", () => { daftar.hapus(t.id); tampil(); });

    li.append(cek, isi, del);
    ul.append(li);
  });

  $("jmlAktif").textContent = daftar.items.filter(t => !t.selesai).length;
  $("jmlTelat").textContent = daftar.items.filter(t => t.cekTerlambat()).length;
  $("jmlSelesai").textContent = daftar.items.filter(t => t.selesai).length;
}

function pesan(teks, ok = false) {
  const p = $("pesan");
  p.textContent = teks;
  p.className = ok ? "ok" : "";
}

$("jenis").addEventListener("change", e => {
  const j = e.target.value;
  $("labelDetail").hidden = j === "umum";
  $("teksDetail").textContent = j === "kuliah" ? "Mata kuliah" : "Nama klien atau proyek";
  $("detail").value = "";
});

$("formTugas").addEventListener("submit", e => {
  e.preventDefault();
  try {
    const t = DaftarTugas.buat($("jenis").value, $("judul").value, $("prioritas").value,
                               $("deadline").value, $("detail").value);
    daftar.tambah(t);
    e.target.reset();
    $("labelDetail").hidden = true;
    pesan("Tugas tersimpan.", true);
    tampil();
  } catch (err) {
    pesan(err.message);
  }
});

$("filter").addEventListener("click", e => {
  const f = e.target.dataset.f;
  if (!f) return;
  modeFilter = f;
  document.querySelectorAll("#filter button").forEach(b => b.classList.toggle("on", b === e.target));
  tampil();
});

tampil();
