"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { ShieldCheck, Loader2, LogIn } from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Cek apakah profil user sudah ada di Firestore
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // Otomatis daftarkan sebagai 'pembina' jika pertama kali login
        // (nanti bisa Anda ubah manual di Firestore Console untuk akun Dewan/Asesor)
        await setDoc(userRef, {
          name: user.displayName || "Pengguna",
          email: user.email || "",
          role: "pembina",
          active: true,
          created_at: serverTimestamp(),
        });
      }

      router.push("/");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan.";
      console.error("Detail error login:", err);
      setError(`Gagal login: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[85vh] flex-col items-center justify-center p-6">
      <div className="w-full space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <ShieldCheck className="h-8 w-8" />
        </div>

        <div className="space-y-1">
          <h1 className="text-lg font-bold text-zinc-900">
            Homebase Pramuka
          </h1>
          <p className="text-xs text-zinc-500">
            MTsN 10 Kuningan • Gudep 32.045 / 32.046
          </p>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          Masuk dengan Akun Google
        </button>

        <p className="text-[11px] text-zinc-400">
          Akses khusus Pembina, Dewan Penggalang, dan Asesor Akreditasi.
        </p>
      </div>
    </main>
  );
}