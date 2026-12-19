"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";

interface KopLaporanProps {
  judul: string;
  subjudul?: string;
}

export default function KopLaporan({ judul, subjudul }: KopLaporanProps) {
  const router = useRouter();

  return (
    <>
      {/* Toolbar (sembunyi saat print) */}
      <div className="mb-4 flex items-center justify-between gap-2 print:hidden">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Printer className="h-4 w-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      {/* Kop Surat Resmi */}
      <header className="mb-4 flex items-center gap-3 border-b-2 border-zinc-900 pb-3">
        <img
          src="/logo-gudep.png"
          alt="Logo Gudep"
          className="h-16 w-16 shrink-0 object-contain"
        />
        <div className="flex-1 text-center pr-12">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-700">
            Gerakan Pramuka Kwartir Ranting Cigandamekar
          </p>
          <h1 className="text-base font-bold uppercase text-zinc-900">
            Gugus Depan 32.045 / 32.046 — MTsN 10 Kuningan
          </h1>
          <p className="text-[11px] text-zinc-600">
            Sistem Homebase Pramuka • Dokumentasi & Akreditasi
          </p>
          <div className="mt-1.5">
            <h2 className="text-sm font-bold uppercase underline">{judul}</h2>
            {subjudul && (
              <p className="mt-0.5 text-[11px] text-zinc-600">{subjudul}</p>
            )}
          </div>
        </div>
      </header>
    </>
  );
}