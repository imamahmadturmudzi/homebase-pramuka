import Link from "next/link";
import { ShieldCheck, FolderKanban, Users, Wallet, ChevronRight } from "lucide-react";

const komponen = [
  { kode: "01", nama: "Pembinaan Anggota Muda", maks: 168.0, capaian: 0, bobot: "38,6%" },
  { kode: "02", nama: "Pengelolaan Anggota Dewasa", maks: 157.5, capaian: 0, bobot: "36,2%" },
  { kode: "03", nama: "Sarana dan Prasarana", maks: 20.4, capaian: 0, bobot: "4,7%" },
  { kode: "04", nama: "Organisasi, Adm, Keuangan & Kerjasama", maks: 89.6, capaian: 0, bobot: "20,6%" },
];

export default function HomePage() {
  const totalMaks = 435.5;
  const totalCapaian = komponen.reduce((acc, item) => acc + item.capaian, 0);
  const persentase = ((totalCapaian / totalMaks) * 100).toFixed(1);

  return (
    <main className="p-4 space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between pt-2">
        <div>
          <p className="text-xs font-medium text-emerald-700">Gudep 32.045 / 32.046</p>
          <h1 className="text-lg font-bold tracking-tight text-zinc-900">
            Pramuka MTsN 10 Kuningan
          </h1>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <ShieldCheck className="h-5 w-5" />
        </div>
      </header>

      {/* Kartu Skor Kesiapan Akreditasi */}
      <section className="rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-800 p-5 text-white shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-100">
            Kesiapan Akreditasi (Self-Assessment)
          </span>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
            {persentase}%
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-bold">{totalCapaian.toFixed(1)}</span>
          <span className="text-sm text-emerald-100">/ {totalMaks} poin</span>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-amber-300 transition-all"
            style={{ width: `${Math.min(Number(persentase), 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-emerald-100">
          Status prediksi: <strong className="text-white">CUKUP</strong> (Target Paripurna: &ge; 334,51)
        </p>
      </section>

      {/* Aksi Cepat */}
      <section className="grid grid-cols-3 gap-3">
        <Link
          href="/borang"
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-xs active:scale-95 transition"
        >
          <FolderKanban className="h-5 w-5 text-emerald-700" />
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
          <Link href="/borang" className="text-xs font-medium text-emerald-700">
            Lihat semua
          </Link>
        </div>

        <div className="space-y-2.5">
          {komponen.map((k) => {
            const pct = ((k.capaian / k.maks) * 100).toFixed(0);
            return (
              <Link
                key={k.kode}
                href={`/borang?kategori=${k.kode}`}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-3.5 transition hover:border-emerald-300"
              >
                <div className="flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {k.kode}
                    </span>
                    <span className="text-xs font-semibold text-zinc-800 line-clamp-1">
                      {k.nama}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500">
                      {k.capaian}/{k.maks}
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