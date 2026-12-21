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

interface LogbookItem {
  id: string;
  tanggal: string;
  judul: string;
  ringkasan: string;
  created_by_name?: string;
}

export default function LaporanLogbookPage() {
  const today = new Date().toISOString().split("T")[0];
  const [logList, setLogList] = useState<LogbookItem[]>([]);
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
    const fetchLog = async () => {
      try {
        const q = query(collection(db, "logbook"), orderBy("tanggal", "asc"));
        const snap = await getDocs(q);
        setLogList(
          snap.docs.map((d) => ({
            id: d.id,
            tanggal: d.data().tanggal || "",
            judul: d.data().judul || "",
            ringkasan: d.data().ringkasan || d.data().catatan || "-",
            created_by_name: d.data().created_by_name || "-",
          }))
        );
      } catch {
        // Abaikan jika gagal
      } finally {
        setLoading(false);
      }
    };
    fetchLog();
  }, []);

  const { start, end, label } = getRentangTanggal(periode);
  const filteredLog = logList.filter((l) => l.tanggal >= start && l.tanggal <= end);

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      <KopLaporan
        judul="Laporan Logbook Kegiatan"
        subjudul={`Gugus Depan 32.045 / 32.046 MTsN 10 Kuningan • ${label}`}
      />

      <FilterPeriodeLaporan value={periode} onChange={setPeriode} />

      {loading ? (
        <div className="flex justify-center py-10 text-red-800">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <table className="w-full border-collapse border border-zinc-400">
            <thead>
              <tr className="bg-zinc-100">
                <th className="w-8 border border-zinc-400 px-2 py-1.5 text-center">No</th>
                <th className="w-24 border border-zinc-400 px-2 py-1.5 text-center">Tanggal</th>
                <th className="w-40 border border-zinc-400 px-2 py-1.5 text-left">Judul Kegiatan</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Ringkasan / Evaluasi</th>
                <th className="w-28 border border-zinc-400 px-2 py-1.5 text-left">Dicatat Oleh</th>
              </tr>
            </thead>
            <tbody>
              {filteredLog.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                  >
                    Tidak ada catatan logbook pada periode ini.
                  </td>
                </tr>
              ) : (
                filteredLog.map((l, idx) => (
                  <tr key={l.id}>
                    <td className="border border-zinc-400 px-2 py-1 text-center">{idx + 1}</td>
                    <td className="border border-zinc-400 px-2 py-1 text-center whitespace-nowrap">
                      {l.tanggal}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 font-medium">{l.judul}</td>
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

          <TandaTanganLaporan tanggalCetak={tanggalCetak} satuan="semua" />
        </div>
      )}
    </main>
  );
}