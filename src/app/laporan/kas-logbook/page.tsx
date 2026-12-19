"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import KopLaporan from "@/components/KopLaporan";

interface KasItem {
  id: string;
  tanggal: string;
  jenis: string;
  keterangan: string;
  nominal: number;
}

interface LogItem {
  id: string;
  tanggal: string;
  judul: string;
  catatan: string;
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
          query(collection(db, "keuangan_kas"), orderBy("tanggal", "desc"))
        );
        setKasList(
          kasSnap.docs.map((d) => ({
            id: d.id,
            tanggal: d.data().tanggal || "",
            jenis: d.data().jenis || "masuk",
            keterangan: d.data().keterangan || "",
            nominal: Number(d.data().nominal || 0),
          }))
        );

        const logSnap = await getDocs(
          query(collection(db, "logbook"), orderBy("tanggal", "desc"))
        );
        setLogList(
          logSnap.docs.map((d) => ({
            id: d.id,
            tanggal: d.data().tanggal || "",
            judul: d.data().judul || "",
            catatan: d.data().catatan || "",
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
      <KopLaporan
        judul="Laporan Keuangan Kas & Logbook Kegiatan"
        subjudul={`Dicetak pada: ${tanggalCetak || "-"}`}
      />

      {loading ? (
        <div className="flex justify-center py-10 text-emerald-700">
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
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Tanggal</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Keterangan</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-right">Masuk</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-right">Keluar</th>
                </tr>
              </thead>
              <tbody>
                {kasList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                    >
                      Belum ada transaksi kas.
                    </td>
                  </tr>
                ) : (
                  kasList.map((k) => (
                    <tr key={k.id}>
                      <td className="border border-zinc-400 px-2 py-1 whitespace-nowrap">
                        {k.tanggal}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1">
                        {k.keterangan}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 text-right">
                        {k.jenis === "masuk" ? rp(k.nominal) : "-"}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 text-right">
                        {k.jenis === "keluar" ? rp(k.nominal) : "-"}
                      </td>
                    </tr>
                  ))
                )}
                <tr className="bg-zinc-100 font-bold">
                  <td colSpan={2} className="border border-zinc-400 px-2 py-1.5">
                    TOTAL
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5 text-right">
                    {rp(totalMasuk)}
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5 text-right">
                    {rp(totalKeluar)}
                  </td>
                </tr>
                <tr className="bg-emerald-50 font-bold">
                  <td colSpan={2} className="border border-zinc-400 px-2 py-1.5">
                    SALDO AKHIR
                  </td>
                  <td
                    colSpan={2}
                    className="border border-zinc-400 px-2 py-1.5 text-right"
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
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Tanggal</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Kegiatan</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {logList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                    >
                      Belum ada catatan kegiatan.
                    </td>
                  </tr>
                ) : (
                  logList.map((l) => (
                    <tr key={l.id}>
                      <td className="border border-zinc-400 px-2 py-1 whitespace-nowrap">
                        {l.tanggal}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1 font-medium">
                        {l.judul}
                      </td>
                      <td className="border border-zinc-400 px-2 py-1">
                        {l.catatan}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          {/* Tanda Tangan */}
          <section className="mt-8 grid grid-cols-2 gap-6 pt-4 text-center break-inside-avoid">
            <div>
              <p>Mengetahui,</p>
              <p className="font-semibold">Kamabigus MTsN 10 Kuningan</p>
              <div className="h-16" />
              <p className="font-semibold underline">__________________________</p>
            </div>
            <div>
              <p>Kuningan, {tanggalCetak}</p>
              <p className="font-semibold">Pembina / Bendahara Gudep</p>
              <div className="h-16" />
              <p className="font-semibold underline">__________________________</p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}