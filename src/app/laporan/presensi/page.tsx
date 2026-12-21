"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import KopLaporan from "@/components/KopLaporan";
import TandaTanganLaporan from "@/components/TandaTanganLaporan";

type FilterSatuan = "semua" | "L" | "P";
type SortBy = "nama" | "kelas" | "regu";
type ModePresensi = "harian" | "bulan" | "semester" | "tahun_ajaran";

interface AnggotaItem {
  id: string;
  nama: string;
  nta: string;
  jk: "L" | "P";
  regu: string;
  kelas: string;
}

interface PresensiDoc {
  tanggal: string; // YYYY-MM-DD
  materi: string;
  detail: Record<string, string>;
}

function getRentangPresensi(
  mode: ModePresensi,
  tanggal: string,
  bulan: string,
  tahun: string,
  semester: "ganjil" | "genap"
): { start: string; end: string; label: string } {
  if (mode === "harian") {
    return { start: tanggal, end: tanggal, label: `Tanggal: ${tanggal || "-"}` };
  }

  if (mode === "bulan" && bulan) {
    const [y, m] = bulan.split("-").map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    const namaBulan = new Date(y, m - 1, 1).toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
    return {
      start: `${bulan}-01`,
      end: `${bulan}-${String(lastDay).padStart(2, "0")}`,
      label: `Bulan: ${namaBulan}`,
    };
  }

  if (mode === "semester" && tahun) {
    if (semester === "ganjil") {
      return {
        start: `${tahun}-07-01`,
        end: `${tahun}-12-31`,
        label: `Semester Ganjil (${tahun})`,
      };
    }
    return {
      start: `${tahun}-01-01`,
      end: `${tahun}-06-30`,
      label: `Semester Genap (${tahun})`,
    };
  }

  if (mode === "tahun_ajaran" && tahun) {
    const yStart = Number(tahun);
    const yEnd = yStart + 1;
    return {
      start: `${yStart}-07-01`,
      end: `${yEnd}-06-30`,
      label: `Tahun Ajaran ${yStart}/${yEnd}`,
    };
  }

  return { start: tanggal, end: tanggal, label: `Tanggal: ${tanggal || "-"}` };
}

function LaporanPresensiContent() {
  const searchParams = useSearchParams();
  const paramSatuan = searchParams.get("satuan");
  const initialSatuan: FilterSatuan =
    paramSatuan === "L" || paramSatuan === "P" ? paramSatuan : "semua";

  const today = new Date().toISOString().split("T")[0];
  const [mode, setMode] = useState<ModePresensi>("semester");
  const [tanggal, setTanggal] = useState(today);
  const [bulan, setBulan] = useState(today.slice(0, 7));
  const [tahun, setTahun] = useState(today.slice(0, 4));
  const [semester, setSemester] = useState<"ganjil" | "genap">(
    new Date().getMonth() >= 6 ? "ganjil" : "genap"
  );
  const [satuan, setSatuan] = useState<FilterSatuan>(initialSatuan);
  const [sortBy, setSortBy] = useState<SortBy>("nama");

  const [anggotaList, setAnggotaList] = useState<AnggotaItem[]>([]);
  const [allPresensi, setAllPresensi] = useState<PresensiDoc[]>([]);
  const [harianMateri, setHarianMateri] = useState("");
  const [harianKehadiran, setHarianKehadiran] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [anggotaSnap, presensiSnap] = await Promise.all([
          getDocs(collection(db, "anggota")),
          getDocs(collection(db, "presensi")),
        ]);

        const list: AnggotaItem[] = anggotaSnap.docs.map((d) => {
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

        const pList: PresensiDoc[] = presensiSnap.docs.map((d) => ({
          tanggal: d.id,
          materi: d.data().materi || "-",
          detail: d.data().detail || {},
        }));
        setAllPresensi(pList);
      } catch {
        // Abaikan jika gagal
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Data harian tunggal (untuk mode === "harian")
  useEffect(() => {
    if (mode !== "harian" || !tanggal) return;
    const fetchHarian = async () => {
      try {
        const snap = await getDoc(doc(db, "presensi", tanggal));
        if (snap.exists()) {
          setHarianMateri(snap.data().materi || "-");
          setHarianKehadiran(snap.data().detail || {});
        } else {
          setHarianMateri("Belum ada data presensi pada tanggal ini");
          setHarianKehadiran({});
        }
      } catch {
        setHarianMateri("-");
        setHarianKehadiran({});
      }
    };
    fetchHarian();
  }, [mode, tanggal]);

  const { start, end, label } = getRentangPresensi(
    mode,
    tanggal,
    bulan,
    tahun,
    semester
  );

  // Filter pertemuan yang masuk dalam rentang
  const pertemuanDalamRentang = useMemo(
    () =>
      allPresensi.filter((p) => p.tanggal >= start && p.tanggal <= end),
    [allPresensi, start, end]
  );

  const filteredAnggota = useMemo(
    () =>
      anggotaList
        .filter((a) => (satuan === "semua" ? true : a.jk === satuan))
        .sort((a, b) => {
          if (sortBy === "kelas") {
            const cmpKelas = a.kelas.localeCompare(b.kelas, "id", {
              numeric: true,
            });
            return cmpKelas !== 0 ? cmpKelas : a.nama.localeCompare(b.nama, "id");
          }
          if (sortBy === "regu") {
            const cmpRegu = a.regu.localeCompare(b.regu, "id");
            return cmpRegu !== 0 ? cmpRegu : a.nama.localeCompare(b.nama, "id");
          }
          return a.nama.localeCompare(b.nama, "id");
        }),
    [anggotaList, satuan, sortBy]
  );

  // Hitung akumulasi H/I/S/A per anggota untuk mode rekap
  const rekapPerAnggota = useMemo(() => {
    const map: Record<string, { H: number; I: number; S: number; A: number }> = {};
    filteredAnggota.forEach((a) => {
      map[a.id] = { H: 0, I: 0, S: 0, A: 0 };
    });
    pertemuanDalamRentang.forEach((p) => {
      Object.entries(p.detail).forEach(([uid, status]) => {
        if (!map[uid]) return;
        if (status === "H" || status === "I" || status === "S" || status === "A") {
          map[uid][status] += 1;
        }
      });
    });
    return map;
  }, [filteredAnggota, pertemuanDalamRentang]);

  const countHarian = (s: string) =>
    filteredAnggota.filter((a) => harianKehadiran[a.id] === s).length;

  const totalPertemuan = pertemuanDalamRentang.length;

  const labelSatuan =
    satuan === "L"
      ? "Putera (Gudep 32.045)"
      : satuan === "P"
        ? "Puteri (Gudep 32.046)"
        : "Putera & Puteri (32.045 / 32.046)";

  const tanggalCetak = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-white p-4 text-zinc-900 print:p-0">
      <KopLaporan
        judul={
          mode === "harian"
            ? `Laporan Presensi Kehadiran — ${labelSatuan}`
            : `Rekapitulasi Presensi Kehadiran — ${labelSatuan}`
        }
        subjudul={
          mode === "harian"
            ? `${label} • Materi: ${harianMateri || "-"}`
            : `${label} • Total Pertemuan Tercatat: ${totalPertemuan} kali`
        }
      />

      {/* Filter Mode, Periode, Satuan & Urutan (sembunyi saat print) */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-xs print:hidden">
        <div className="flex items-center gap-1.5">
          <label className="font-semibold text-zinc-700">Periode:</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as ModePresensi)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 font-medium focus:border-red-700 focus:outline-none"
          >
            <option value="harian">Harian (1 Tanggal)</option>
            <option value="bulan">Bulanan</option>
            <option value="semester">Semester</option>
            <option value="tahun_ajaran">1 Tahun Ajaran</option>
          </select>
        </div>

        {mode === "harian" && (
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
          />
        )}

        {mode === "bulan" && (
          <input
            type="month"
            value={bulan}
            onChange={(e) => setBulan(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
          />
        )}

        {mode === "semester" && (
          <>
            <select
              value={semester}
              onChange={(e) =>
                setSemester(e.target.value as "ganjil" | "genap")
              }
              className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
            >
              <option value="ganjil">Ganjil (Jul–Des)</option>
              <option value="genap">Genap (Jan–Jun)</option>
            </select>
            <input
              type="number"
              min={2020}
              max={2100}
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              className="w-20 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
            />
          </>
        )}

        {mode === "tahun_ajaran" && (
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={2020}
              max={2100}
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              className="w-20 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
            />
            <span className="text-zinc-500">
              / {Number(tahun || 0) + 1}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <label className="font-semibold text-zinc-700">Satuan:</label>
          <select
            value={satuan}
            onChange={(e) => setSatuan(e.target.value as FilterSatuan)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
          >
            <option value="semua">Semua (32.045 / 32.046)</option>
            <option value="L">Putera (32.045)</option>
            <option value="P">Puteri (32.046)</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <label className="font-semibold text-zinc-700">Urutkan:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 focus:border-red-700 focus:outline-none"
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
          {mode === "harian" ? (
            <p className="font-medium text-zinc-700">
              Rekap ({filteredAnggota.length} anggota):{" "}
              <strong>Hadir (H): {countHarian("H")}</strong> •{" "}
              <strong>Izin (I): {countHarian("I")}</strong> •{" "}
              <strong>Sakit (S): {countHarian("S")}</strong> •{" "}
              <strong>Alpa (A): {countHarian("A")}</strong>
            </p>
          ) : (
            <p className="font-medium text-zinc-700">
              Total Anggota: <strong>{filteredAnggota.length}</strong> • Total
              Pertemuan Tercatat: <strong>{totalPertemuan} kali</strong>
            </p>
          )}

          <table className="w-full border-collapse border border-zinc-400">
            <thead>
              <tr className="bg-zinc-100">
                <th className="w-8 border border-zinc-400 px-2 py-1.5 text-center">No</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">NTA</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Nama Anggota</th>
                <th className="w-10 border border-zinc-400 px-2 py-1.5 text-center">L/P</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-left">Regu</th>
                <th className="border border-zinc-400 px-2 py-1.5 text-center">Kelas</th>
                {mode === "harian" ? (
                  <th className="border border-zinc-400 px-2 py-1.5 text-center">Ket</th>
                ) : (
                  <>
                    <th className="w-10 border border-zinc-400 px-1.5 py-1.5 text-center">H</th>
                    <th className="w-10 border border-zinc-400 px-1.5 py-1.5 text-center">I</th>
                    <th className="w-10 border border-zinc-400 px-1.5 py-1.5 text-center">S</th>
                    <th className="w-10 border border-zinc-400 px-1.5 py-1.5 text-center">A</th>
                    <th className="w-14 border border-zinc-400 px-1.5 py-1.5 text-center">% Hadir</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredAnggota.length === 0 ? (
                <tr>
                  <td
                    colSpan={mode === "harian" ? 7 : 11}
                    className="border border-zinc-400 px-2 py-3 text-center text-zinc-500"
                  >
                    Belum ada data anggota pada satuan ini.
                  </td>
                </tr>
              ) : (
                filteredAnggota.map((a, idx) => {
                  const r = rekapPerAnggota[a.id] || { H: 0, I: 0, S: 0, A: 0 };
                  const persen =
                    totalPertemuan > 0
                      ? Math.round((r.H / totalPertemuan) * 100)
                      : 0;
                  return (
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
                      {mode === "harian" ? (
                        <td className="border border-zinc-400 px-2 py-1 text-center font-bold">
                          {harianKehadiran[a.id] || "-"}
                        </td>
                      ) : (
                        <>
                          <td className="border border-zinc-400 px-1.5 py-1 text-center font-semibold text-emerald-700">
                            {r.H}
                          </td>
                          <td className="border border-zinc-400 px-1.5 py-1 text-center text-amber-700">
                            {r.I}
                          </td>
                          <td className="border border-zinc-400 px-1.5 py-1 text-center text-sky-700">
                            {r.S}
                          </td>
                          <td className="border border-zinc-400 px-1.5 py-1 text-center text-red-700">
                            {r.A}
                          </td>
                          <td className="border border-zinc-400 px-1.5 py-1 text-center font-bold">
                            {totalPertemuan > 0 ? `${persen}%` : "-"}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <TandaTanganLaporan
            tanggalCetak={mode === "harian" ? tanggal : tanggalCetak}
            satuan={satuan}
          />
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