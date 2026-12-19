"use client";

import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import KopLaporan from "@/components/KopLaporan";

interface AnggotaItem {
  id: string;
  nama: string;
  regu?: string;
  kelas?: string;
}

export default function LaporanPresensiPage() {
  const [tanggal, setTanggal] = useState("");
  const [materi, setMateri] = useState("");
  const [anggotaList, setAnggotaList] = useState<AnggotaItem[]>([]);
  const [kehadiran, setKehadiran] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTanggal(new Date().toISOString().split("T")[0]);
    const fetchAnggota = async () => {
      try {
        const snap = await getDocs(collection(db, "anggota"));
        setAnggotaList(
          snap.docs.map((d) => ({
            id: d.id,
            nama: d.data().nama || "",
            regu: d.data().regu || "-",
            kelas: d.data().kelas || "-",
          }))
        );
      } catch {
        // Abaikan jika gagal
      } finally {
        setLoading(false);
      }
    };
    fetchAnggota();
  }, []);

  useEffect(() => {
    if (!tanggal) return;
    const fetchPresensi = async () => {
      try {
        const snap = await getDoc(doc(db, "presensi", tanggal));
        if (snap.exists()) {
          setMateri(snap.data().materi || "-");
          setKehadiran(snap.data().detail || {});
        } else {
          setMateri("Belum ada data presensi pada tanggal ini");
          setKehadiran({});
        }
      } catch {
        setMateri("-");
        setKehadiran({});
      }
    };
    fetchPresensi();
  }, [tanggal]);

  const count = (s: string) =>
    Object.values(kehadiran).filter((v) => v === s).length;

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      <KopLaporan
        judul="Laporan Presensi Kehadiran Anggota"
        subjudul={`Tanggal: ${tanggal || "-"} • Materi: ${materi || "-"}`}
      />

      {/* Filter Tanggal (sembunyi saat print) */}
      <div className="mb-4 flex items-center gap-2 print:hidden">
        <label className="text-xs font-semibold text-zinc-700">
          Pilih Tanggal:
        </label>
        <input
          type="date"
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-10 text-emerald-700">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <p className="font-medium text-zinc-700">
            Rekap: <strong>Hadir (H): {count("H")}</strong> •{" "}
            <strong>Izin (I): {count("I")}</strong> •{" "}
            <strong>Sakit (S): {count("S")}</strong> •{" "}
            <strong>Alpa (A): {count("A")}</strong>
          </p>

          <table className="w-full border-collapse border border-zinc-400">
            <thead>
              <tr className="bg-zinc-100">
                <th className="border border-zinc-400 px-2 py-1.5 text-center w-8">No</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Nama Anggota</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Regu</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-center">Kelas</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-center">Ket</th>
              </tr>
            </thead>
            <tbody>
              {anggotaList.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                  >
                    Belum ada data anggota.
                  </td>
                </tr>
              ) : (
                anggotaList.map((a, idx) => (
                  <tr key={a.id}>
                    <td className="border border-zinc-400 px-2 py-1 text-center">
                      {idx + 1}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 font-medium">
                      {a.nama}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1">{a.regu}</td>
                    <td className="border border-zinc-400 px-2 py-1 text-center">
                      {a.kelas}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 text-center font-bold">
                      {kehadiran[a.id] || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Tanda Tangan */}
          <section className="mt-8 grid grid-cols-2 gap-6 pt-4 text-center break-inside-avoid">
            <div>
              <p>Mengetahui,</p>
              <p className="font-semibold">Kamabigus MTsN 10 Kuningan</p>
              <div className="h-16" />
              <p className="font-semibold underline">__________________________</p>
            </div>
            <div>
              <p>Kuningan, {tanggal}</p>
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