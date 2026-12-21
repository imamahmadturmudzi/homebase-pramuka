"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import KopLaporan from "@/components/KopLaporan";
import TandaTanganLaporan from "@/components/TandaTanganLaporan";

type FilterSatuan = "semua" | "L" | "P";
type SortBy = "nama" | "kelas" | "regu";

interface AnggotaItem {
  id: string;
  nama: string;
  nta: string;
  jk: "L" | "P";
  regu: string;
  kelas: string;
}

function LaporanPresensiContent() {
  const searchParams = useSearchParams();
  const paramSatuan = searchParams.get("satuan");
  const initialSatuan: FilterSatuan =
    paramSatuan === "L" || paramSatuan === "P" ? paramSatuan : "semua";

  const [tanggal, setTanggal] = useState("");
  const [materi, setMateri] = useState("");
  const [satuan, setSatuan] = useState<FilterSatuan>(initialSatuan);
  const [sortBy, setSortBy] = useState<SortBy>("nama");
  const [anggotaList, setAnggotaList] = useState<AnggotaItem[]>([]);
  const [kehadiran, setKehadiran] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTanggal(new Date().toISOString().split("T")[0]);
    const fetchAnggota = async () => {
      try {
        const snap = await getDocs(collection(db, "anggota"));
        const list: AnggotaItem[] = snap.docs.map((d) => {
          const data = d.data();
          const satuanStr = String(data.satuan || "");
          const derivedJk: "L" | "P" =
            data.jk === "P" || satuanStr.includes("Putri") ? "P" : "L";
          return {
            id: d.id,
            nama: data.nama || "",
            nta: data.nta || "-",
            jk: derivedJk,
            regu: data.regu || "-",
            kelas: data.kelas || "-",
          };
        });
        setAnggotaList(list);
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

  const filteredAnggota = anggotaList
    .filter((a) => (satuan === "semua" ? true : a.jk === satuan))
    .sort((a, b) => {
      if (sortBy === "kelas") {
        const cmpKelas = a.kelas.localeCompare(b.kelas, "id", { numeric: true });
        return cmpKelas !== 0 ? cmpKelas : a.nama.localeCompare(b.nama, "id");
      }
      if (sortBy === "regu") {
        const cmpRegu = a.regu.localeCompare(b.regu, "id");
        return cmpRegu !== 0 ? cmpRegu : a.nama.localeCompare(b.nama, "id");
      }
      return a.nama.localeCompare(b.nama, "id");
    });

  const count = (s: string) =>
    filteredAnggota.filter((a) => kehadiran[a.id] === s).length;

  const labelSatuan =
    satuan === "L"
      ? "Putera (Gudep 32.045)"
      : satuan === "P"
        ? "Puteri (Gudep 32.046)"
        : "Putera & Puteri (32.045 / 32.046)";

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      <KopLaporan
        judul={`Laporan Presensi Kehadiran — ${labelSatuan}`}
        subjudul={`Tanggal: ${tanggal || "-"} • Materi: ${materi || "-"}`}
      />

      {/* Filter Tanggal, Satuan & Urutan (sembunyi saat print) */}
      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-zinc-700">Tanggal:</label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:border-red-700 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-zinc-700">Satuan:</label>
          <select
            value={satuan}
            onChange={(e) => setSatuan(e.target.value as FilterSatuan)}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:border-red-700 focus:outline-none"
          >
            <option value="semua">Semua (32.045 / 32.046)</option>
            <option value="L">Putera (32.045)</option>
            <option value="P">Puteri (32.046)</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-zinc-700">Urutkan:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:border-red-700 focus:outline-none"
          >
            <option value="nama">Nama (A–Z)</option>
            <option value="kelas">Kelas → Nama</option>
            <option value="regu">Regu → Nama</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10 text-red-800">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <p className="font-medium text-zinc-700">
            Rekap ({filteredAnggota.length} anggota):{" "}
            <strong>Hadir (H): {count("H")}</strong> •{" "}
            <strong>Izin (I): {count("I")}</strong> •{" "}
            <strong>Sakit (S): {count("S")}</strong> •{" "}
            <strong>Alpa (A): {count("A")}</strong>
          </p>

          <table className="w-full border-collapse border border-zinc-400">
            <thead>
              <tr className="bg-zinc-100">
                <th className="w-8 border border-zinc-400 px-2 py-1.5 text-center">No</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">NTA</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Nama Anggota</th>
                <th className="w-10 border border-zinc-400 px-2 py-1.5 text-center">L/P</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Regu</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-center">Kelas</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-center">Ket</th>
              </tr>
            </thead>
            <tbody>
              {filteredAnggota.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                  >
                    Belum ada data anggota pada satuan ini.
                  </td>
                </tr>
              ) : (
                filteredAnggota.map((a, idx) => (
                  <tr key={a.id}>
                    <td className="border border-zinc-400 px-2 py-1 text-center">
                      {idx + 1}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 whitespace-nowrap">
                      {a.nta}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 font-medium">
                      {a.nama}
                    </td>
                    <td className="border border-zinc-400 px-2 py-1 text-center">
                      {a.jk}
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

          <TandaTanganLaporan tanggalCetak={tanggal} satuan={satuan} />
        </div>
      )}
    </main>
  );
}

export default function LaporanPresensiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-red-800">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <LaporanPresensiContent />
    </Suspense>
  );
}