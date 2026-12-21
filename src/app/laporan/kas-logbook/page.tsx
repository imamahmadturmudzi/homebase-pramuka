"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { ArrowLeft, Loader2, Printer } from "lucide-react";
import { db } from "@/lib/firebase";
import KopLaporan from "@/components/KopLaporan";
import TandaTanganLaporan from "@/components/TandaTanganLaporan";

interface KasItem {
  id: string;
  tanggal: string;
  jenis: string;
  keterangan: string;
  nominal: number;
  created_by_name?: string;
}

interface LogItem {
  id: string;
  tanggal: string;
  judul: string;
  ringkasan: string;
  created_by_name?: string;
}

export default function LaporanKasLogbookPage() {
  const [kasList, setKasList] = useState<KasItem[]>([]);
  const [logList, setLogList] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tanggalCetak, setTanggalCetak] = useState("");

  useEffect(() => {
    setTanggalCetak(
      new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );

    const fetchData = async () => {
      try {
        const kasSnap = await getDocs(
          query(collection(db, "keuangan_kas"), orderBy("tanggal", "asc"))
        );
        setKasList(
          kasSnap.docs.map((d) => ({
            id: d.id,
            tanggal: d.data().tanggal || "",
            jenis: d.data().jenis || "masuk",
            keterangan: d.data().keterangan || "",
            nominal: Number(d.data().nominal || 0),
            created_by_name: d.data().created_by_name || "-",
          }))
        );

        const logSnap = await getDocs(
          query(collection(db, "logbook"), orderBy("tanggal", "asc"))
        );
        setLogList(
          logSnap.docs.map((d) => ({
            id: d.id,
            tanggal: d.data().tanggal || "",
            judul: d.data().judul || "",
            ringkasan: d.data().ringkasan || d.data().catatan || "-",
            created_by_name: d.data().created_by_name || "-",
          }))
        );
      } catch {
        // Biarkan kosong jika gagal baca
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalMasuk = kasList
    .filter((k) => k.jenis === "masuk")
    .reduce((s, k) => s + k.nominal, 0);
  const totalKeluar = kasList
    .filter((k) => k.jenis === "keluar")
    .reduce((s, k) => s + k.nominal, 0);
  const saldo = totalMasuk - totalKeluar;

  const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      {/* Toolbar navigasi & cetak (tersembunyi saat print) */}
      <div className="mb-4 flex items-center justify-between gap-2 print:hidden">
        <Link
          href="/kas-logbook"
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900"
        >
          <Printer className="h-3.5 w-3.5" />
          Cetak PDF
        </button>
      </div>

      <KopLaporan
        judul="Laporan Keuangan Kas & Logbook Kegiatan"
        subjudul={`Dicetak pada: ${tanggalCetak || "-"}`}
      />

      {loading ? (
        <div className="flex justify-center py-10 text-red-800">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-5 text-xs">
          {/* Keuangan Kas */}
          <section>
            <h3 className="mb-2 font-bold uppercase text-zinc-800">
              A. Rekapitulasi Kas Gugus Depan
            </h3>
            <table className="w-full border-collapse border border-zinc-400">
              <thead>
                <tr className="bg-zinc-100">
                  <th className="w-8 border border-zinc-400 px-2 py-1.5 text-center">No</th>
                  <th className="w-24 border border-zinc-400 px-2 py-1.5 text-left">Tanggal</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Keterangan</th>
                  <th className="w-28 border border-zinc-400 px-2 py-1.5 text-right">Masuk</th>
                  <th className="w-28 border border-zinc-400 px-2 py-1.5 text-right">Keluar</th>
                  <th className="w-28 border border-zinc-400 px-2 py-1.5 text-left">Dicatat Oleh</th>
                </tr>
              </thead>
              <tbody>
                {kasList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                    >
                      Belum ada transaksi kas.
                    </td>
                  </tr>
                ) : (
                  kasList.map((k, idx) => (
                    <tr key={k.id}>
                      <td className="border border-zinc-400 px-2 py-1 text-center">
                        {idx + 1}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 whitespace-nowrap">
                        {k.tanggal}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1">
                        {k.keterangan}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 text-right whitespace-nowrap">
                        {k.jenis === "masuk" ? rp(k.nominal) : "-"}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 text-right whitespace-nowrap">
                        {k.jenis === "keluar" ? rp(k.nominal) : "-"}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 text-[10px]">
                        {k.created_by_name}
                      </td>
                    </tr>
                  ))
                )}
                <tr className="bg-zinc-100 font-bold">
                  <td colSpan={3} className="border border-zinc-400 px-2 py-1.5">
                    TOTAL
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5 text-right whitespace-nowrap">
                    {rp(totalMasuk)}
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5 text-right whitespace-nowrap">
                    {rp(totalKeluar)}
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5" />
                </tr>
                <tr className="bg-red-50 font-bold">
                  <td colSpan={3} className="border border-zinc-400 px-2 py-1.5">
                    SALDO AKHIR
                  </td>
                  <td
                    colSpan={3}
                    className="border border-zinc-400 px-2 py-1.5 text-right whitespace-nowrap"
                  >
                    {rp(saldo)}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Logbook Kegiatan */}
          <section>
            <h3 className="mb-2 font-bold uppercase text-zinc-800">
              B. Logbook Kegiatan
            </h3>
            <table className="w-full border-collapse border border-zinc-400">
              <thead>
                <tr className="bg-zinc-100">
                  <th className="w-8 border border-zinc-400 px-2 py-1.5 text-center">No</th>
                  <th className="w-24 border border-zinc-400 px-2 py-1.5 text-left">Tanggal</th>
                  <th className="w-40 border border-zinc-400 px-2 py-1.5 text-left">Kegiatan</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Ringkasan / Evaluasi</th>
                  <th className="w-28 border border-zinc-400 px-2 py-1.5 text-left">Dicatat Oleh</th>
                </tr>
              </thead>
              <tbody>
                {logList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                    >
                      Belum ada catatan kegiatan.
                    </td>
                  </tr>
                ) : (
                  logList.map((l, idx) => (
                    <tr key={l.id}>
                      <td className="border border-zinc-400 px-2 py-1 text-center">
                        {idx + 1}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 whitespace-nowrap">
                        {l.tanggal}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 font-medium">
                        {l.judul}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 leading-relaxed">
                        {l.ringkasan}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 text-[10px]">
                        {l.created_by_name}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          <TandaTanganLaporan tanggalCetak={tanggalCetak} satuan="semua" />
        </div>
      )}
    </main>
  );
}