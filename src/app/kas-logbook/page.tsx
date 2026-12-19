"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  BookOpen,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  Loader2,
  X,
  ExternalLink,
  Printer,
} from "lucide-react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface TransaksiKas {
  id: string;
  tanggal: string;
  jenis: "masuk" | "keluar";
  nominal: number;
  keterangan: string;
}

interface LogbookItem {
  id: string;
  tanggal: string;
  judul: string;
  ringkasan: string;
  drive_url?: string;
}

export default function KasLogbookPage() {
  const [activeTab, setActiveTab] = useState<"kas" | "logbook">("kas");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // State Kas
  const [kasList, setKasList] = useState<TransaksiKas[]>([]);
  const [showKasModal, setShowKasModal] = useState(false);
  const [tglKas, setTglKas] = useState("");
  const [jenisKas, setJenisKas] = useState<"masuk" | "keluar">("masuk");
  const [nominal, setNominal] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [savingKas, setSavingKas] = useState(false);

  // State Logbook
  const [logList, setLogList] = useState<LogbookItem[]>([]);
  const [showLogModal, setShowLogModal] = useState(false);
  const [tglLog, setTglLog] = useState("");
  const [judulLog, setJudulLog] = useState("");
  const [ringkasanLog, setRingkasanLog] = useState("");
  const [driveUrlLog, setDriveUrlLog] = useState("");
  const [savingLog, setSavingLog] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const qKas = query(collection(db, "keuangan_kas"), orderBy("tanggal", "desc"));
      const snapKas = await getDocs(qKas);
      setKasList(
        snapKas.docs.map((d) => ({
          id: d.id,
          tanggal: d.data().tanggal || "",
          jenis: d.data().jenis || "masuk",
          nominal: Number(d.data().nominal || 0),
          keterangan: d.data().keterangan || "",
        }))
      );

      const qLog = query(collection(db, "logbook"), orderBy("tanggal", "desc"));
      const snapLog = await getDocs(qLog);
      setLogList(
        snapLog.docs.map((d) => ({
          id: d.id,
          tanggal: d.data().tanggal || "",
          judul: d.data().judul || "",
          ringkasan: d.data().ringkasan || "",
          drive_url: d.data().drive_url || "",
        }))
      );
    } catch {
      setErrorMsg("Belum bisa memuat data (pastikan Anda sudah login).");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setTglKas(today);
    setTglLog(today);
    fetchData();
  }, []);

  const totalMasuk = kasList
    .filter((k) => k.jenis === "masuk")
    .reduce((acc, k) => acc + k.nominal, 0);
  const totalKeluar = kasList
    .filter((k) => k.jenis === "keluar")
    .reduce((acc, k) => acc + k.nominal, 0);
  const saldoAkhir = totalMasuk - totalKeluar;

  const formatRupiah = (angka: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka);

  const handleSimpanKas = async (e: React.FormEvent) => {
    e.preventDefault();
    const nilai = Number(nominal);
    if (!keterangan.trim() || !nilai || nilai <= 0) return;
    setSavingKas(true);
    setErrorMsg("");
    try {
      const docRef = await addDoc(collection(db, "keuangan_kas"), {
        tanggal: tglKas,
        jenis: jenisKas,
        nominal: nilai,
        keterangan: keterangan.trim(),
        created_at: serverTimestamp(),
      });
      setKasList((prev) =>
        [
          {
            id: docRef.id,
            tanggal: tglKas,
            jenis: jenisKas,
            nominal: nilai,
            keterangan: keterangan.trim(),
          },
          ...prev,
        ].sort((a, b) => b.tanggal.localeCompare(a.tanggal))
      );
      setNominal("");
      setKeterangan("");
      setShowKasModal(false);
    } catch {
      setErrorMsg("Gagal menyimpan kas. Pastikan Anda login sebagai Pembina/Dewan.");
    } finally {
      setSavingKas(false);
    }
  };

  const handleHapusKas = async (id: string) => {
    try {
      await deleteDoc(doc(db, "keuangan_kas", id));
      setKasList((prev) => prev.filter((k) => k.id !== id));
    } catch {
      setErrorMsg("Gagal menghapus. Hanya Pembina yang dapat menghapus data kas.");
    }
  };

  const handleSimpanLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judulLog.trim() || !ringkasanLog.trim()) return;
    setSavingLog(true);
    setErrorMsg("");
    try {
      const docRef = await addDoc(collection(db, "logbook"), {
        tanggal: tglLog,
        judul: judulLog.trim(),
        ringkasan: ringkasanLog.trim(),
        drive_url: driveUrlLog.trim(),
        created_at: serverTimestamp(),
      });
      setLogList((prev) =>
        [
          {
            id: docRef.id,
            tanggal: tglLog,
            judul: judulLog.trim(),
            ringkasan: ringkasanLog.trim(),
            drive_url: driveUrlLog.trim(),
          },
          ...prev,
        ].sort((a, b) => b.tanggal.localeCompare(a.tanggal))
      );
      setJudulLog("");
      setRingkasanLog("");
      setDriveUrlLog("");
      setShowLogModal(false);
    } catch {
      setErrorMsg("Gagal menyimpan logbook. Pastikan Anda sudah login.");
    } finally {
      setSavingLog(false);
    }
  };

  const handleHapusLog = async (id: string) => {
    try {
      await deleteDoc(doc(db, "logbook", id));
      setLogList((prev) => prev.filter((l) => l.id !== id));
    } catch {
      setErrorMsg("Gagal menghapus. Hanya Pembina yang dapat menghapus logbook.");
    }
  };

  return (
    <main className="p-4 space-y-4">
      <header className="flex items-center justify-between gap-2 pt-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-emerald-700">Gudep 32.045 / 32.046</p>
          <h1 className="truncate text-lg font-bold text-zinc-900">Kas & Logbook</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/laporan/kas-logbook"
            className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>PDF</span>
          </Link>
          <button
            onClick={() =>
              activeTab === "kas" ? setShowKasModal(true) : setShowLogModal(true)
            }
            className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Catat
          </button>
        </div>
      </header>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-zinc-200/70 p-1">
        <button
          onClick={() => setActiveTab("kas")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
            activeTab === "kas"
              ? "bg-white text-emerald-800 shadow-xs"
              : "text-zinc-600"
          }`}
        >
          <Wallet className="h-4 w-4" />
          Buku Kas
        </button>
        <button
          onClick={() => setActiveTab("logbook")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
            activeTab === "logbook"
              ? "bg-white text-emerald-800 shadow-xs"
              : "text-zinc-600"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Logbook
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{errorMsg}</p>
      )}

      {loading ? (
        <div className="flex justify-center py-10 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : activeTab === "kas" ? (
        /* TAB 1: BUKU KAS */
        <div className="space-y-3">
          {/* Kartu Saldo */}
          <section className="rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-800 p-4 text-white shadow-sm">
            <p className="text-[11px] font-medium text-emerald-100">Saldo Kas Saat Ini</p>
            <p className="mt-1 text-2xl font-bold">{formatRupiah(saldoAkhir)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-2.5 text-[11px]">
              <div>
                <p className="text-emerald-200">Total Masuk</p>
                <p className="font-semibold">{formatRupiah(totalMasuk)}</p>
              </div>
              <div>
                <p className="text-emerald-200">Total Keluar</p>
                <p className="font-semibold">{formatRupiah(totalKeluar)}</p>
              </div>
            </div>
          </section>

          {kasList.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-400">
              Belum ada transaksi kas. Klik tombol <strong>+ Catat</strong> di atas.
            </p>
          ) : (
            <div className="space-y-2">
              {kasList.map((k) => {
                const isMasuk = k.jenis === "masuk";
                return (
                  <div
                    key={k.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white p-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isMasuk
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {isMasuk ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-zinc-900">
                          {k.keterangan}
                        </p>
                        <p className="text-[10px] text-zinc-500">{k.tanggal}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-xs font-bold ${
                          isMasuk ? "text-emerald-700" : "text-red-600"
                        }`}
                      >
                        {isMasuk ? "+" : "-"}
                        {formatRupiah(k.nominal)}
                      </span>
                      <button
                        onClick={() => handleHapusKas(k.id)}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: LOGBOOK KEGIATAN */
        <div className="space-y-2.5">
          {logList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-zinc-300" />
              <p className="mt-2 text-xs text-zinc-500">
                Belum ada catatan logbook. Klik <strong>+ Catat</strong> di atas.
              </p>
            </div>
          ) : (
            logList.map((l) => (
              <div
                key={l.id}
                className="rounded-2xl border border-zinc-200 bg-white p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold text-emerald-700">
                      {l.tanggal}
                    </p>
                    <h3 className="text-xs font-bold text-zinc-900">{l.judul}</h3>
                  </div>
                  <button
                    onClick={() => handleHapusLog(l.id)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">{l.ringkasan}</p>
                {l.drive_url && (
                  <a
                    href={l.drive_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Lihat Dokumentasi Drive
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Tambah Kas */}
      {showKasModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <form
            onSubmit={handleSimpanKas}
            className="w-full max-w-md space-y-3 rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900">Catat Transaksi Kas</h2>
              <button
                type="button"
                onClick={() => setShowKasModal(false)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={tglKas}
                  onChange={(e) => setTglKas(e.target.value)}
                  required
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                />
                <select
                  value={jenisKas}
                  onChange={(e) => setJenisKas(e.target.value as "masuk" | "keluar")}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="masuk">Uang Masuk</option>
                  <option value="keluar">Uang Keluar</option>
                </select>
              </div>
              <input
                type="number"
                placeholder="Nominal (Rp)"
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                required
                min={1}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Keterangan (mis: Iuran mingguan Regu Elang)"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingKas}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {savingKas && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Transaksi
            </button>
          </form>
        </div>
      )}

      {/* Modal Tambah Logbook */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <form
            onSubmit={handleSimpanLog}
            className="w-full max-w-md space-y-3 rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900">Catat Logbook Kegiatan</h2>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <input
                type="date"
                value={tglLog}
                onChange={(e) => setTglLog(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Judul kegiatan (mis: Latihan PBB & Morse)"
                value={judulLog}
                onChange={(e) => setJudulLog(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder="Ringkasan kegiatan, kendala, atau catatan evaluasi..."
                value={ringkasanLog}
                onChange={(e) => setRingkasanLog(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="url"
                placeholder="Link foto/dokumen Google Drive (opsional)"
                value={driveUrlLog}
                onChange={(e) => setDriveUrlLog(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingLog}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {savingLog && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Logbook
            </button>
          </form>
        </div>
      )}
    </main>
  );
}