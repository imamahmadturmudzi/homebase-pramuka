"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  ClipboardCheck,
  Trash2,
  Loader2,
  CheckCircle2,
  X,
  Printer,
} from "lucide-react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Anggota {
  id: string;
  nama: string;
  nta: string;
  jk: "L" | "P";
  kelas: string;
  regu: string;
  satuan: "Putra (32.045)" | "Putri (32.046)";
  sku: "Belum" | "Ramu" | "Rakit" | "Terap";
}

type StatusHadir = "H" | "I" | "S" | "A";
type FilterSatuan = "semua" | "L" | "P";

export default function AnggotaPage() {
  const [activeTab, setActiveTab] = useState<"anggota" | "presensi">("anggota");
  const [filterSatuan, setFilterSatuan] = useState<FilterSatuan>("semua");
  const [anggotaList, setAnggotaList] = useState<Anggota[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // State modal tambah anggota
  const [showModal, setShowModal] = useState(false);
  const [nama, setNama] = useState("");
  const [nta, setNta] = useState("");
  const [jk, setJk] = useState<"L" | "P">("L");
  const [kelas, setKelas] = useState("7.1");
  const [regu, setRegu] = useState("");
  const [sku, setSku] = useState<Anggota["sku"]>("Ramu");
  const [saving, setSaving] = useState(false);

  // State presensi
  const [tanggal, setTanggal] = useState("");
  const [materi, setMateri] = useState("");
  const [kehadiran, setKehadiran] = useState<Record<string, StatusHadir>>({});
  const [savingPresensi, setSavingPresensi] = useState(false);
  const [pesanPresensi, setPesanPresensi] = useState("");

  // Ambil daftar anggota dari Firestore
  const fetchAnggota = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const q = query(collection(db, "anggota"), orderBy("nama", "asc"));
      const snap = await getDocs(q);
      setAnggotaList(
        snap.docs.map((d) => {
          const data = d.data();
          const satuan: Anggota["satuan"] =
            data.satuan || (data.jk === "P" ? "Putri (32.046)" : "Putra (32.045)");
          const derivedJk: "L" | "P" =
            data.jk === "P" || satuan.includes("Putri") ? "P" : "L";
          return {
            id: d.id,
            nama: data.nama || "",
            nta: data.nta || "",
            jk: derivedJk,
            kelas: data.kelas || "",
            regu: data.regu || "",
            satuan,
            sku: data.sku || "Belum",
          };
        })
      );
    } catch {
      setErrorMsg("Belum bisa memuat data anggota (pastikan Anda sudah login).");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTanggal(new Date().toISOString().split("T")[0]);
    fetchAnggota();
  }, []);

  // Ambil data presensi saat tanggal berubah
  useEffect(() => {
    if (activeTab !== "presensi") return;
    const fetchPresensi = async () => {
      setPesanPresensi("");
      try {
        const snap = await getDoc(doc(db, "presensi", tanggal));
        if (snap.exists()) {
          const data = snap.data();
          setMateri(data.materi || "");
          setKehadiran(data.detail || {});
        } else {
          setMateri("");
          const defaults: Record<string, StatusHadir> = {};
          anggotaList.forEach((a) => {
            defaults[a.id] = "H";
          });
          setKehadiran(defaults);
        }
      } catch {
        // Abaikan jika gagal baca
      }
    };
    fetchPresensi();
  }, [activeTab, tanggal, anggotaList]);

  const handleTambahAnggota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !regu.trim()) return;
    setSaving(true);
    setErrorMsg("");

    const satuanOtomatis: Anggota["satuan"] =
      jk === "L" ? "Putra (32.045)" : "Putri (32.046)";

    try {
      const docRef = await addDoc(collection(db, "anggota"), {
        nama: nama.trim(),
        nta: nta.trim() || "-",
        jk,
        kelas: kelas.trim(),
        regu: regu.trim(),
        satuan: satuanOtomatis,
        sku,
        created_at: serverTimestamp(),
      });
      setAnggotaList((prev) =>
        [
          ...prev,
          {
            id: docRef.id,
            nama: nama.trim(),
            nta: nta.trim() || "-",
            jk,
            kelas: kelas.trim(),
            regu: regu.trim(),
            satuan: satuanOtomatis,
            sku,
          },
        ].sort((a, b) => a.nama.localeCompare(b.nama))
      );
      setNama("");
      setNta("");
      setRegu("");
      setShowModal(false);
    } catch {
      setErrorMsg("Gagal menambah anggota. Pastikan Anda login sebagai Pembina.");
    } finally {
      setSaving(false);
    }
  };

  const handleHapusAnggota = async (id: string) => {
    try {
      await deleteDoc(doc(db, "anggota", id));
      setAnggotaList((prev) => prev.filter((a) => a.id !== id));
    } catch {
      setErrorMsg("Gagal menghapus. Hanya Pembina yang dapat menghapus anggota.");
    }
  };

  const handleSimpanPresensi = async () => {
    setSavingPresensi(true);
    setPesanPresensi("");
    try {
      await setDoc(
        doc(db, "presensi", tanggal),
        {
          tanggal,
          materi: materi.trim() || "Latihan Rutin",
          detail: kehadiran,
          updated_at: serverTimestamp(),
        },
        { merge: true }
      );
      setPesanPresensi(`Presensi tanggal ${tanggal} berhasil disimpan!`);
    } catch {
      setPesanPresensi("Gagal menyimpan presensi. Pastikan Anda sudah login.");
    } finally {
      setSavingPresensi(false);
    }
  };

  // Filter daftar sesuai satuan (Semua / Pa / Pi)
  const filteredAnggota = anggotaList.filter((a) => {
    if (filterSatuan === "semua") return true;
    return a.jk === filterSatuan;
  });

  const ringkasanHadir = filteredAnggota.map((a) => kehadiran[a.id] || "H");
  const jmlH = ringkasanHadir.filter((s) => s === "H").length;
  const jmlI = ringkasanHadir.filter((s) => s === "I").length;
  const jmlS = ringkasanHadir.filter((s) => s === "S").length;
  const jmlA = ringkasanHadir.filter((s) => s === "A").length;

  return (
    <main className="p-4 space-y-4">
      <header className="flex items-center justify-between gap-2 pt-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-red-800">Gudep 32.045 / 32.046</p>
          <h1 className="truncate text-lg font-bold text-zinc-900">Anggota & Presensi</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/laporan/presensi?satuan=${filterSatuan}`}
            className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] font-semibold text-red-900 hover:bg-red-100"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>PDF</span>
          </Link>
          {activeTab === "anggota" && (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 rounded-xl bg-red-800 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-red-900"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Tambah
            </button>
          )}
        </div>
      </header>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-zinc-200/70 p-1">
        <button
          onClick={() => setActiveTab("anggota")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
            activeTab === "anggota"
              ? "bg-white text-red-900 shadow-xs"
              : "text-zinc-600"
          }`}
        >
          <Users className="h-4 w-4" />
          Daftar Anggota ({anggotaList.length})
        </button>
        <button
          onClick={() => setActiveTab("presensi")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
            activeTab === "presensi"
              ? "bg-white text-red-900 shadow-xs"
              : "text-zinc-600"
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          Presensi
        </button>
      </div>

      {/* Filter Satuan (Semua / Putra / Putri) */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { key: "semua", label: `Semua (${anggotaList.length})` },
            {
              key: "L",
              label: `Putra 32.045 (${anggotaList.filter((a) => a.jk === "L").length})`,
            },
            {
              key: "P",
              label: `Putri 32.046 (${anggotaList.filter((a) => a.jk === "P").length})`,
            },
          ] as { key: FilterSatuan; label: string }[]
        ).map((item) => (
          <button
            key={item.key}
            onClick={() => setFilterSatuan(item.key)}
            className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
              filterSatuan === item.key
                ? "bg-red-800 text-white"
                : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{errorMsg}</p>
      )}

      {loading ? (
        <div className="flex justify-center py-10 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : activeTab === "anggota" ? (
        /* TAB 1: DAFTAR ANGGOTA */
        <div className="space-y-2">
          {filteredAnggota.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
              <Users className="mx-auto h-8 w-8 text-zinc-300" />
              <p className="mt-2 text-xs text-zinc-500">
                Belum ada data anggota pada filter ini.
              </p>
            </div>
          ) : (
            filteredAnggota.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-3.5"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-zinc-900">{a.nama}</p>
                    <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[9px] font-bold text-zinc-600">
                      {a.jk === "L" ? "Pa" : "Pi"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    NTA: {a.nta || "-"} • Kelas {a.kelas} • Regu {a.regu}
                  </p>
                  <div className="mt-1.5 flex gap-1.5">
                    <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-800">
                      {a.satuan}
                    </span>
                    <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                      SKU: {a.sku}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleHapusAnggota(a.id)}
                  className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  title="Hapus anggota"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        /* TAB 2: PRESENSI LATIHAN */
        <div className="space-y-3">
          <div className="space-y-2.5 rounded-2xl border border-zinc-200 bg-white p-3.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600">
                  Tanggal Latihan
                </label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-2.5 py-1.5 text-xs focus:border-red-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600">
                  Materi / Agenda
                </label>
                <input
                  type="text"
                  placeholder="mis: Tali-temali"
                  value={materi}
                  onChange={(e) => setMateri(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-2.5 py-1.5 text-xs focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-around rounded-xl bg-zinc-50 py-2 text-[11px] font-semibold">
              <span className="text-emerald-700">Hadir: {jmlH}</span>
              <span className="text-sky-700">Izin: {jmlI}</span>
              <span className="text-amber-600">Sakit: {jmlS}</span>
              <span className="text-red-600">Alfa: {jmlA}</span>
            </div>
          </div>

          {filteredAnggota.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-400">
              Tidak ada anggota pada filter satuan ini.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredAnggota.map((a) => {
                const status = kehadiran[a.id] || "H";
                return (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-zinc-900">
                        {a.nama}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {a.jk === "L" ? "Pa" : "Pi"} • {a.kelas} • {a.regu}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {(["H", "I", "S", "A"] as StatusHadir[]).map((st) => {
                        const active = status === st;
                        const colorMap: Record<StatusHadir, string> = {
                          H: active ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-500",
                          I: active ? "bg-sky-600 text-white" : "bg-zinc-100 text-zinc-500",
                          S: active ? "bg-amber-500 text-white" : "bg-zinc-100 text-zinc-500",
                          A: active ? "bg-red-600 text-white" : "bg-zinc-100 text-zinc-500",
                        };
                        return (
                          <button
                            key={st}
                            onClick={() =>
                              setKehadiran((prev) => ({ ...prev, [a.id]: st }))
                            }
                            className={`h-7 w-7 rounded-lg text-xs font-bold transition ${colorMap[st]}`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {pesanPresensi && (
                <p className="rounded-xl bg-red-50 p-2.5 text-center text-xs font-medium text-red-900">
                  {pesanPresensi}
                </p>
              )}

              <button
                onClick={handleSimpanPresensi}
                disabled={savingPresensi}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-red-800 py-3 text-xs font-semibold text-white shadow-sm hover:bg-red-900 disabled:opacity-60"
              >
                {savingPresensi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Simpan Presensi ({tanggal})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal Tambah Anggota */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <form
            onSubmit={handleTambahAnggota}
            className="w-full max-w-md space-y-3 rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900">Tambah Anggota Baru</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <input
                type="text"
                placeholder="Nama lengkap siswa"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Nomor Tanda Anggota / NTA (opsional)"
                value={nta}
                onChange={(e) => setNta(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={jk}
                  onChange={(e) => setJk(e.target.value as "L" | "P")}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                >
                  <option value="L">Laki-laki (Putra 32.045)</option>
                  <option value="P">Perempuan (Putri 32.046)</option>
                </select>
                <input
                  type="text"
                  placeholder="Kelas (mis: 7.1)"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  required
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Nama Regu (mis: Elang)"
                  value={regu}
                  onChange={(e) => setRegu(e.target.value)}
                  required
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
                <select
                  value={sku}
                  onChange={(e) => setSku(e.target.value as Anggota["sku"])}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                >
                  <option value="Belum">SKU: Belum</option>
                  <option value="Ramu">SKU: Ramu</option>
                  <option value="Rakit">SKU: Rakit</option>
                  <option value="Terap">SKU: Terap</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-800 py-2.5 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Anggota
            </button>
          </form>
        </div>
      )}
    </main>
  );
}