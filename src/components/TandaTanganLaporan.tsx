"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface TandaTanganProps {
  tanggalCetak: string;
  satuan?: "semua" | "L" | "P";
}

interface DataPejabat {
  kamabigus_nama: string;
  kamabigus_nip: string;
  pembina_pa_nama: string;
  pembina_pa_nta: string;
  pembina_pi_nama: string;
  pembina_pi_nta: string;
}

export default function TandaTanganLaporan({
  tanggalCetak,
  satuan = "semua",
}: TandaTanganProps) {
  const [pejabat, setPejabat] = useState<DataPejabat>({
    kamabigus_nama: "__________________________",
    kamabigus_nip: "-",
    pembina_pa_nama: "Imam Ahmad Turmudzi, S.Pd.I.",
    pembina_pa_nta: "-",
    pembina_pi_nama: "Nurliza Mustika, S.Pd.",
    pembina_pi_nta: "-",
  });

  useEffect(() => {
    const loadPejabat = async () => {
      try {
        const snap = await getDoc(doc(db, "gudep_profile", "main"));
        if (snap.exists()) {
          const d = snap.data();
          setPejabat((prev) => ({
            kamabigus_nama: d.kamabigus_nama || prev.kamabigus_nama,
            kamabigus_nip: d.kamabigus_nip || prev.kamabigus_nip,
            pembina_pa_nama: d.pembina_pa_nama || prev.pembina_pa_nama,
            pembina_pa_nta: d.pembina_pa_nta || prev.pembina_pa_nta,
            pembina_pi_nama: d.pembina_pi_nama || prev.pembina_pi_nama,
            pembina_pi_nta: d.pembina_pi_nta || prev.pembina_pi_nta,
          }));
        }
      } catch {
        // Gunakan nilai default jika gagal baca
      }
    };
    loadPejabat();
  }, []);

  return (
    <section className="mt-8 space-y-6 pt-4 text-xs text-zinc-900 break-inside-avoid">
      <div className="text-right">
        <p>Kuningan, {tanggalCetak || "-"}</p>
      </div>

      {satuan === "semua" ? (
        <div className="grid grid-cols-2 gap-6 text-center">
          <div>
            <p className="font-semibold">Pembina Putera (Gudep 32.045)</p>
            <div className="h-16" />
            <p className="font-bold underline">{pejabat.pembina_pa_nama}</p>
            <p className="text-[11px] text-zinc-600">
              NTA/NIP. {pejabat.pembina_pa_nta}
            </p>
          </div>
          <div>
            <p className="font-semibold">Pembina Puteri (Gudep 32.046)</p>
            <div className="h-16" />
            <p className="font-bold underline">{pejabat.pembina_pi_nama}</p>
            <p className="text-[11px] text-zinc-600">
              NTA/NIP. {pejabat.pembina_pi_nta}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 text-center">
          <div />
          <div>
            <p className="font-semibold">
              {satuan === "L"
                ? "Pembina Putera (Gudep 32.045)"
                : "Pembina Puteri (Gudep 32.046)"}
            </p>
            <div className="h-16" />
            <p className="font-bold underline">
              {satuan === "L"
                ? pejabat.pembina_pa_nama
                : pejabat.pembina_pi_nama}
            </p>
            <p className="text-[11px] text-zinc-600">
              NTA/NIP.{" "}
              {satuan === "L"
                ? pejabat.pembina_pa_nta
                : pejabat.pembina_pi_nta}
            </p>
          </div>
        </div>
      )}

      {/* Mengetahui Kamabigus di tengah bawah */}
      <div className="pt-2 text-center">
        <p>Mengetahui,</p>
        <p className="font-semibold">Kamabigus MTsN 10 Kuningan</p>
        <div className="h-16" />
        <p className="font-bold underline">{pejabat.kamabigus_nama}</p>
        <p className="text-[11px] text-zinc-600">
          NIP. {pejabat.kamabigus_nip}
        </p>
      </div>
    </section>
  );
}