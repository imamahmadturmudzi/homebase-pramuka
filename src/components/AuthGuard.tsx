"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Loader2, ShieldAlert } from "lucide-react";
import { auth, db } from "@/lib/firebase";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [blockedMsg, setBlockedMsg] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      const isLoginPage = pathname === "/login";
      setBlockedMsg("");

      if (!user && !isLoginPage) {
        setAllowed(false);
        router.replace("/login");
        setChecking(false);
        return;
      }

      if (user && isLoginPage) {
        setAllowed(false);
        router.replace("/");
        setChecking(false);
        return;
      }

      if (user) {
        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const data = snap.data();
            if (data.active === false) {
              setAllowed(false);
              setBlockedMsg("Akun Anda sedang dinonaktifkan oleh Pembina.");
              setChecking(false);
              return;
            }
            if (
              data.role === "asesor" &&
              (pathname.startsWith("/anggota") || pathname.startsWith("/kas-logbook"))
            ) {
              setAllowed(false);
              router.replace("/borang");
              setChecking(false);
              return;
            }
          }
        } catch {
          // Lanjutkan jika belum terbaca
        }
      }

      setAllowed(true);
      setChecking(false);
    });

    return () => unsub();
  }, [pathname, router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-emerald-700">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  if (blockedMsg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center space-y-3 bg-zinc-50">
        <ShieldAlert className="h-10 w-10 text-red-600" />
        <p className="text-sm font-bold text-zinc-900">Akses Ditutup</p>
        <p className="text-xs text-zinc-600">{blockedMsg}</p>
        <button
          onClick={() => signOut(auth).then(() => router.replace("/login"))}
          className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Keluar Akun
        </button>
      </div>
    );
  }

  if (!allowed) return null;

  return <>{children}</>;
}