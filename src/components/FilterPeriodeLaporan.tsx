"use client";

export type ModePeriode = "semua" | "minggu" | "bulan" | "tahun" | "rentang";

export interface PeriodeValue {
  mode: ModePeriode;
  tglAcuan: string; // YYYY-MM-DD (untuk mode minggu)
  bulan: string;    // YYYY-MM (untuk mode bulan)
  tahun: string;    // YYYY (untuk mode tahun)
  dari: string;     // YYYY-MM-DD (untuk mode rentang)
  sampai: string;   // YYYY-MM-DD (untuk mode rentang)
}

export function getRentangTanggal(p: PeriodeValue): {
  start: string;
  end: string;
  label: string;
} {
  if (p.mode === "semua") {
    return { start: "0000-01-01", end: "9999-12-31", label: "Semua Periode" };
  }

  if (p.mode === "minggu" && p.tglAcuan) {
    const d = new Date(p.tglAcuan + "T00:00:00");
    const day = d.getDay(); // 0=Min, 1=Sen, ...
    const diffToMon = day === 0 ? -6 : 1 - day;
    const sen = new Date(d);
    sen.setDate(d.getDate() + diffToMon);
    const min = new Date(sen);
    min.setDate(sen.getDate() + 6);
    const fmt = (dt: Date) => dt.toISOString().split("T")[0];
    return {
      start: fmt(sen),
      end: fmt(min),
      label: `Minggu: ${fmt(sen)} s.d. ${fmt(min)}`,
    };
  }

  if (p.mode === "bulan" && p.bulan) {
    const [y, m] = p.bulan.split("-").map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    const start = `${p.bulan}-01`;
    const end = `${p.bulan}-${String(lastDay).padStart(2, "0")}`;
    const namaBulan = new Date(y, m - 1, 1).toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
    return { start, end, label: `Bulan: ${namaBulan}` };
  }

  if (p.mode === "tahun" && p.tahun) {
    return {
      start: `${p.tahun}-01-01`,
      end: `${p.tahun}-12-31`,
      label: `Tahun ${p.tahun}`,
    };
  }

  if (p.mode === "rentang") {
    const start = p.dari || "0000-01-01";
    const end = p.sampai || "9999-12-31";
    return {
      start,
      end,
      label: `Periode: ${p.dari || "..."} s.d. ${p.sampai || "..."}`,
    };
  }

  return { start: "0000-01-01", end: "9999-12-31", label: "Semua Periode" };
}

interface Props {
  value: PeriodeValue;
  onChange: (next: PeriodeValue) => void;
}

export default function FilterPeriodeLaporan({ value, onChange }: Props) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-xs print:hidden">
      <label className="font-semibold text-zinc-700">Periode:</label>
      <select
        value={value.mode}
        onChange={(e) =>
          onChange({ ...value, mode: e.target.value as ModePeriode })
        }
        className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 font-medium focus:border-red-700 focus:outline-none"
      >
        <option value="semua">Semua Data</option>
        <option value="minggu">Mingguan</option>
        <option value="bulan">Bulanan</option>
        <option value="tahun">Tahunan</option>
        <option value="rentang">Rentang Tanggal / Beberapa Tahun</option>
      </select>

      {value.mode === "minggu" && (
        <input
          type="date"
          value={value.tglAcuan}
          onChange={(e) => onChange({ ...value, tglAcuan: e.target.value })}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 focus:border-red-700 focus:outline-none"
        />
      )}

      {value.mode === "bulan" && (
        <input
          type="month"
          value={value.bulan}
          onChange={(e) => onChange({ ...value, bulan: e.target.value })}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 focus:border-red-700 focus:outline-none"
        />
      )}

      {value.mode === "tahun" && (
        <input
          type="number"
          min={2020}
          max={2100}
          value={value.tahun}
          onChange={(e) => onChange({ ...value, tahun: e.target.value })}
          className="w-24 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 focus:border-red-700 focus:outline-none"
        />
      )}

      {value.mode === "rentang" && (
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="date"
            value={value.dari}
            onChange={(e) => onChange({ ...value, dari: e.target.value })}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 focus:border-red-700 focus:outline-none"
          />
          <span className="text-zinc-500">s.d.</span>
          <input
            type="date"
            value={value.sampai}
            onChange={(e) => onChange({ ...value, sampai: e.target.value })}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 focus:border-red-700 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}