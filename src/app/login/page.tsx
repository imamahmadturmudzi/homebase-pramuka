"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { ShieldCheck, Loader2, LogIn, Mail, X } from "lucide-react";
import { auth, db } from "@/lib/firebase";

const STORAGE_KEY = "homebase_pramuka_saved_emails";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedEmails, setSavedEmails] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setSavedEmails(JSON.parse(raw));
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  const simpanEmail = (email: string) => {
    try {
      const next = [email, ...savedEmails.filter((e) => e !== email)].slice(0, 5);
      setSavedEmails(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan error storage
    }
  };

  const hapusEmail = (email: string) => {
    try {
      const next = savedEmails.filter((e) => e !== email);
      setSavedEmails(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan error storage
    }
  };

  const handleGoogleLogin = async (emailHint?: string) => {
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      if (emailHint) {
        provider.setCustomParameters({ login_hint: emailHint });
      } else {
        provider.setCustomParameters({ prompt: "select_account" });
      }

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user.email) {
        simpanEmail(user.email);
      }

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          name: user.displayName || "Pengguna",
          email: user.email || "",
          role: "pembina",
          active: true,
          created_at: serverTimestamp(),
        });
      }

      router.replace("/");
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Terjadi kesalahan.";
      console.error("Detail error login:", err);
      setError(`Gagal login: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full space-y-5 rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <ShieldCheck className="h-8 w-8" />
        </div>

        <div className="space-y-1">
          <h1 className="text-lg font-bold text-zinc-900">Homebase Pramuka</h1>
          <p className="text-xs text-zinc-500">
            MTsN 10 Kuningan • Gudep 32.045 / 32.046
          </p>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        {/* Daftar Email yang Pernah Login */}
        {savedEmails.length > 0 && (
          <div className="space-y-2 text-left">
            <p className="text-[11px] font-semibold text-zinc-500">
              Akun yang pernah masuk di perangkat ini:
            </p>
            <div className="space-y-1.5">
              {savedEmails.map((email) => (
                <div
                  key={email}
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2"
                >
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleGoogleLogin(email)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs font-medium text-zinc-800 hover:text-emerald-700 disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span className="truncate">{email}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusEmail(email)}
                    className="rounded-md p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
                    title="Hapus dari daftar"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => handleGoogleLogin()}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {savedEmails.length > 0
            ? "Masuk dengan Akun Lain"
            : "Masuk dengan Akun Google"}
        </button>

        <p className="text-[11px] text-zinc-400">
          Akses khusus Pembina, Dewan Penggalang, dan Asesor Akreditasi.
        </p>
      </div>
    </main>
  );
}