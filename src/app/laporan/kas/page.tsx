"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import KopLaporan from "@/components/KopLaporan";
import TandaTanganLaporan from "@/components/TandaTanganLaporan";
import FilterPeriodeLaporan, {
  getRentangTanggal,
  PeriodeValue,
} from "@/components/FilterPeriodeLaporan";

interface TransaksiKas {
  id: string;
  tanggal: string;
  jenis: "masuk" | "keluar";
  nominal: number;
  keterangan: string;
  created_by_name?: string;
}

export default function LaporanKasPage() {
  const today = new Date().toISOString().split("T")[0];
  const [kasList, setKasList] = useState<TransaksiKas[]>([]);
  const [loading, setLoading] = useState(true);
  const [tanggalCetak, setTanggalCetak] = useState(today);
  const [periode, setPeriode] = useState<PeriodeValue>({
    mode: "bulan",
    tglAcuan: today,
    bulan: today.slice(0, 7),
    tahun: today.slice(0, 4),
    dari: `${today.slice(0, 4)}-01-01`,
    sampai: today,
  });

  useEffect(() => {
    setTanggalCetak(new Date().toISOString().split("T")[0]);
    const fetchKas = async () => {
      try {
        const q = query(collection(db, "keuangan_kas"), orderBy("tanggal", "asc"));
        const snap = await getDocs(q);
        setKasList(
          snap.docs.map((d) => ({
            id: d.id,
            tanggal: d.data().tanggal || "",
            jenis: d.data().jenis || "masuk",
            nominal: Number(d.data().nominal || 0),
            keterangan: d.data().keterangan || "",
            created_by_name: d.data().created_by_name || "-",
          }))
        );
      } catch {
        // Abaikan jika gagal
      } finally {
        setLoading(false);
      }
    };
    fetchKas();
  }, []);

  const { start, end, label } = getRentangTanggal(periode);
  const filteredKas = kasList.filter((k) => k.tanggal >= start && k.tanggal <= end);

  const totalMasuk = filteredKas
    .filter((k) => k.jenis === "masuk")
    .reduce((acc, k) => acc + k.nominal, 0);
  const totalKeluar = filteredKas
    .filter((k) => k.jenis === "keluar")
    .reduce((acc, k) => acc + k.nominal, 0);
  const saldoAkhir = totalMasuk - totalKeluar;

  const formatRupiah = (angka: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka);

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      <KopLaporan
        judul="Laporan Keuangan Buku Kas"
        subjudul={`Gugus Depan 32.045 / 32.046 MTsN 10 Kuningan • ${label}`}
      />

      <FilterPeriodeLaporan value={periode} onChange={setPeriode} />

      {loading ? (
        <div className="flex justify-center py-10 text-red-800">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-zinc-300 bg-zinc-50 p-3 text-center">
            <div>
              <p className="text-[10px] text-zinc-500">Total Pemasukan</p>
              <p className="font-bold text-emerald-700">{formatRupiah(totalMasuk)}</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-500">Total Pengeluaran</p>
              <p className="font-bold text-red-700">{formatRupiah(totalKeluar)}</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-500">Saldo Periode</p>
              <p className="font-bold text-zinc-900">{formatRupiah(saldoAkhir)}</p>
            </div>
          </div>

          <table className="w-full border-collapse border border-zinc-400">
            <thead>
              <tr className="bg-zinc-100">
                <th className="w-8 border border-zinc-400 px-2 py-1.5 text-center">No</th>
                <th className="w-24 border border-zinc-400 px-2 py-1.5 text-center">Tanggal</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Keterangan</th>
                <th className="w-28 border border-zinc-400 px-2 py-1.5 text-right">Masuk</th>
                <th className="w-28 border border-zinc-400 px-2 py-1.5 text-right">Keluar</th>
                <th className="w-28 border border-zinc-400 px-2 py-1.5 text-left">Dicatat Oleh</th>
              </tr>
            </thead>
            <tbody>
              {filteredKas.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                  >
                    Tidak ada transaksi kas pada periode ini.
                  </td>
                </tr>
              ) : (
                filteredKas.map((k, idx) => (
                  <tr key={k.id}>
                    <td className="border border-zinc-400 px-2 py-1 text-center">{idx + 1}</td>
                    <td className="border border-zinc-400 px-2 py-1 text-center whitespace-nowrap">
                      {k.tanggal}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1">{k.keterangan}</td>
                    <td className="border border-zinc-400 px-2 py-1 text-right whitespace-nowrap">
                      {k.jenis === "masuk" ? formatRupiah(k.nominal) : "-"}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 text-right whitespace-nowrap">
                      {k.jenis === "keluar" ? formatRupiah(k.nominal) : "-"}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 text-[10px]">
                      {k.created_by_name}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <TandaTanganLaporan tanggalCetak={tanggalCetak} satuan="semua" />
        </div>
      )}
    </main>
  );
}