"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { BORANG_MASTER, KATEGORI_LIST } from "@/data/borangMaster";
import KopLaporan from "@/components/KopLaporan";

export default function LaporanAkreditasiPage() {
  const [skorMap, setSkorMap] = useState<Record<string, number>>({});
  const [jumlahBuktiMap, setJumlahBuktiMap] = useState<Record<string, number>>({});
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

    const fetchAll = async () => {
      try {
        const snap = await getDocs(collection(db, "borang_instrumen"));
        const sMap: Record<string, number> = {};
        const bMap: Record<string, number> = {};

        for (const d of snap.docs) {
          sMap[d.id] = Number(d.data().skor || 0);
          const buktiSnap = await getDocs(
            collection(db, "borang_instrumen", d.id, "bukti")
          );
          bMap[d.id] = buktiSnap.size;
        }

        setSkorMap(sMap);
        setJumlahBuktiMap(bMap);
      } catch {
        // Biarkan kosong jika gagal baca
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const totalMaks = 435.5;
  const ringkasanKategori = KATEGORI_LIST.map((kat) => {
    const items = BORANG_MASTER.filter((i) => i.kategori === kat.kode);
    const totalSkorItem = items.reduce(
      (sum, item) => sum + (skorMap[item.kode] || 0),
      0
    );
    const maksSkorItem = items.length * 4;
    const capaian =
      maksSkorItem > 0 ? (totalSkorItem / maksSkorItem) * kat.maks : 0;
    return { ...kat, capaian, jumlahItem: items.length };
  });

  const totalCapaian = ringkasanKategori.reduce((s, k) => s + k.capaian, 0);
  const statusPrediksi =
    totalCapaian >= 334.51
      ? "UNGGUL / PARIPURNA"
      : totalCapaian >= 250
        ? "BAIK"
        : totalCapaian >= 150
          ? "CUKUP"
          : "BELUM MEMENUHI";

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      <KopLaporan
        judul="Laporan Rekapitulasi Akreditasi Gugus Depan"
        subjudul={`Dicetak pada: ${tanggalCetak || "-"}`}
      />

      {loading ? (
        <div className="flex justify-center py-10 text-emerald-700">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-5 text-xs">
          {/* Ringkasan Komponen 01-04 */}
          <section>
            <h3 className="mb-2 font-bold uppercase text-zinc-800">
              A. Ringkasan Skor Per Komponen
            </h3>
            <table className="w-full border-collapse border border-zinc-400">
              <thead>
                <tr className="bg-zinc-100">
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Kode</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Komponen</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-right">Capaian</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-right">Maks</th>
                </tr>
              </thead>
              <tbody>
                {ringkasanKategori.map((k) => (
                  <tr key={k.kode}>
                    <td className="border border-zinc-400 px-2 py-1 font-semibold">
                      {k.kode}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1">{k.nama}</td>
                    <td className="border border-zinc-400 px-2 py-1 text-right">
                      {k.capaian.toFixed(1)}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 text-right">
                      {k.maks}
                    </td>
                  </tr>
                ))}
                <tr className="bg-zinc-100 font-bold">
                  <td colSpan={2} className="border border-zinc-400 px-2 py-1.5">
                    TOTAL SKOR ({statusPrediksi})
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5 text-right">
                    {totalCapaian.toFixed(1)}
                  </td>
                  <td className="border border-zinc-400 px-2 py-1.5 text-right">
                    {totalMaks}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Rincian Butir Borang */}
          <section>
            <h3 className="mb-2 font-bold uppercase text-zinc-800">
              B. Rincian Skor & Jumlah Bukti Per Butir
            </h3>
            <table className="w-full border-collapse border border-zinc-400">
              <thead>
                <tr className="bg-zinc-100">
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Kode</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-left">Indikator</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-center">Skor</th>
                  <th className="border border-zinc-400 px-2 py-1.5 text-center">Bukti</th>
                </tr>
              </thead>
              <tbody>
                {BORANG_MASTER.map((item) => (
                  <tr key={item.kode}>
                    <td className="border border-zinc-400 px-2 py-1 font-medium whitespace-nowrap">
                      {item.kode}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1">{item.judul}</td>
                    <td className="border border-zinc-400 px-2 py-1 text-center font-semibold">
                      {skorMap[item.kode] ? `${skorMap[item.kode]}/4` : "-"}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 text-center">
                      {jumlahBuktiMap[item.kode] || 0} file
                    </td>
                  </tr>
                ))}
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
              <p className="font-semibold">Pembina Gudep 32.045 / 32.046</p>
              <div className="h-16" />
              <p className="font-semibold underline">__________________________</p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}