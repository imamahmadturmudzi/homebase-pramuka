"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FolderKanban,
  Users,
  Wallet,
  ChevronRight,
  Loader2,
  Printer,
} from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BORANG_MASTER, KATEGORI_LIST } from "@/data/borangMaster";

export default function HomePage() {
  const [skorPerKategori, setSkorPerKategori] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hitungSkor = async () => {
      try {
        const snap = await getDocs(collection(db, "borang_instrumen"));
        const rawSkor: Record<string, number> = {};
        snap.docs.forEach((d) => {
          rawSkor[d.id] = Number(d.data().skor || 0);
        });

        const hasil: Record<string, number> = {};
        KATEGORI_LIST.forEach((kat) => {
          const items = BORANG_MASTER.filter((i) => i.kategori === kat.kode);
          const totalSkorItem = items.reduce((sum, item) => sum + (rawSkor[item.kode] || 0), 0);
          const maksSkorItem = items.length * 4;
          hasil[kat.kode] = maksSkorItem > 0 ? (totalSkorItem / maksSkorItem) * kat.maks : 0;
        });

        setSkorPerKategori(hasil);
      } catch {
        // Biarkan 0 jika belum login atau gagal baca
      } finally {
        setLoading(false);
      }
    };
    hitungSkor();
  }, []);

  const totalMaks = 435.5;
  const totalCapaian = KATEGORI_LIST.reduce(
    (acc, k) => acc + (skorPerKategori[k.kode] || 0),
    0
  );
  const persentase = ((totalCapaian / totalMaks) * 100).toFixed(1);

  const getStatusPrediksi = (skor: number) => {
    if (skor >= 334.51) return "UNGGUL / PARIPURNA";
    if (skor >= 250) return "BAIK";
    if (skor >= 150) return "CUKUP";
    return "BELUM MEMENUHI";
  };

  return (
    <main className="p-4 space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/logo-gudep.png"
            alt="Logo Gudep MTsN 10 Kuningan"
            className="h-10 w-10 shrink-0 rounded-full object-contain bg-white border border-zinc-200 p-0.5 shadow-xs"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-red-800">Gudep 32.045 / 32.046</p>
            <h1 className="truncate text-base font-bold tracking-tight text-zinc-900">
              Pramuka MTsN 10 Kuningan
            </h1>
          </div>
        </div>
        <Link
          href="/laporan/akreditasi"
          className="flex shrink-0 items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-800 hover:bg-red-100"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>PDF</span>
        </Link>
      </header>

      {/* Kartu Skor Kesiapan Akreditasi Real-Time */}
      <section className="rounded-2xl bg-gradient-to-br from-red-800 via-red-900 to-zinc-900 p-5 text-white shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-red-100">
            Kesiapan Akreditasi (Self-Assessment)
          </span>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
            {loading ? "..." : `${persentase}%`}
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-emerald-200" />
          ) : (
            <span className="text-3xl font-bold">{totalCapaian.toFixed(1)}</span>
          )}
          <span className="text-sm text-emerald-100">/ {totalMaks} poin</span>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-amber-300 transition-all duration-500"
            style={{ width: `${Math.min(Number(persentase), 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-emerald-100">
          Status prediksi:{" "}
          <strong className="text-white">
            {loading ? "Menghitung..." : getStatusPrediksi(totalCapaian)}
          </strong>{" "}
          (Target Paripurna: &ge; 334,51)
        </p>
      </section>

      {/* Aksi Cepat */}
      <section className="grid grid-cols-3 gap-3">
        <Link
          href="/borang"
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-xs active:scale-95 transition"
        >
          <FolderKanban className="h-5 w-5 text-red-800" />
          <span className="text-xs font-medium text-zinc-700">Borang 01–04</span>
        </Link>
        <Link
          href="/anggota"
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-xs active:scale-95 transition"
        >
          <Users className="h-5 w-5 text-sky-700" />
          <span className="text-xs font-medium text-zinc-700">Presensi</span>
        </Link>
        <Link
          href="/kas-logbook"
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-xs active:scale-95 transition"
        >
          <Wallet className="h-5 w-5 text-amber-600" />
          <span className="text-xs font-medium text-zinc-700">Kas & Log</span>
        </Link>
      </section>

      {/* Daftar 4 Komponen Akreditasi */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-800">Komponen Akreditasi</h2>
          <Link href="/borang" className="text-xs font-medium text-red-800">
            Lihat semua
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {KATEGORI_LIST.map((k) => {
            const capaian = skorPerKategori[k.kode] || 0;
            const pct = ((capaian / k.maks) * 100).toFixed(0);
            return (
              <Link
                key={k.kode}
                href={`/borang?kategori=${k.kode}`}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-3.5 transition hover:border-red-300"
              >
                <div className="flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-800">
                      {k.kode}
                    </span>
                    <span className="text-xs font-semibold text-zinc-800 line-clamp-1">
                      {k.nama}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500">
                      {capaian.toFixed(1)}/{k.maks}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}