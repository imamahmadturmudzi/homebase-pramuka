"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { LogOut, LogIn, Save, Loader2, Shield, Building2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";

export default function ProfilPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pesan, setPesan] = useState("");

  // State Identitas Gudep (sesuai sheet Identitas Excel)
  const [gudep, setGudep] = useState({
    nomor_gudep: "32.045 / 32.046",
    pangkalan: "MTsN 10 Kuningan",
    kwarran: "Cigandamekar",
    kwarcab: "Kuningan",
    kwarda: "Jawa Barat",
    periode_akreditasi: "2026 - 2030",
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const snap = await getDoc(doc(db, "gudep_profile", "main"));
          if (snap.exists()) {
            setGudep((prev) => ({ ...prev, ...snap.data() }));
          }
        } catch {
          // Abaikan jika belum ada data
        }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSimpanGudep = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setPesan("");
    try {
      await setDoc(doc(db, "gudep_profile", "main"), gudep, { merge: true });
      setPesan("Identitas Gugus Depan berhasil disimpan.");
    } catch {
      setPesan("Gagal menyimpan. Pastikan akun Anda memiliki role Pembina.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-zinc-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <main className="p-4 space-y-5">
      <header className="pt-2">
        <p className="text-xs font-medium text-emerald-700">Pengaturan Sistem</p>
        <h1 className="text-lg font-bold text-zinc-900">Profil & Identitas Gudep</h1>
      </header>

      {/* Kartu Status Akun */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        {user ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Shield className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-zinc-900">
                  {user.displayName || "Pengguna"}
                </p>
                <p className="truncate text-xs text-zinc-500">{user.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-zinc-600">Anda belum login.</p>
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <LogIn className="h-3.5 w-3.5" />
              Login
            </Link>
          </div>
        )}
      </section>

      {/* Form Identitas Gudep */}
      <form
        onSubmit={handleSimpanGudep}
        className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4"
      >
        <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
          <Building2 className="h-4 w-4 text-emerald-700" />
          <h2 className="text-xs font-bold text-zinc-800">
            Data Identitas Gugus Depan
          </h2>
        </div>

        <div className="space-y-2.5 text-xs">
          <div>
            <label className="mb-1 block font-medium text-zinc-600">
              Nomor Gugus Depan
            </label>
            <input
              type="text"
              value={gudep.nomor_gudep}
              onChange={(e) => setGudep({ ...gudep, nomor_gudep: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-zinc-600">
              Pangkalan
            </label>
            <input
              type="text"
              value={gudep.pangkalan}
              onChange={(e) => setGudep({ ...gudep, pangkalan: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-medium text-zinc-600">
                Kwarran
              </label>
              <input
                type="text"
                value={gudep.kwarran}
                onChange={(e) => setGudep({ ...gudep, kwarran: e.target.value })}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600">
                Kwarcab
              </label>
              <input
                type="text"
                value={gudep.kwarcab}
                onChange={(e) => setGudep({ ...gudep, kwarcab: e.target.value })}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block font-medium text-zinc-600">
                Kwarda
              </label>
              <input
                type="text"
                value={gudep.kwarda}
                onChange={(e) => setGudep({ ...gudep, kwarda: e.target.value })}
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-zinc-600">
                Periode Akreditasi
              </label>
              <input
                type="text"
                value={gudep.periode_akreditasi}
                onChange={(e) =>
                  setGudep({ ...gudep, periode_akreditasi: e.target.value })
                }
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {pesan && (
          <p className="rounded-xl bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
            {pesan}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || !user}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          Simpan Identitas Gudep
        </button>
      </form>
    </main>
  );
}