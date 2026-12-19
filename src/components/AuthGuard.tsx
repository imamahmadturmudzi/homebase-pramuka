"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      const isLoginPage = pathname === "/login";

      if (!user && !isLoginPage) {
        setAllowed(false);
        router.replace("/login");
      } else if (user && isLoginPage) {
        setAllowed(false);
        router.replace("/");
      } else {
        setAllowed(true);
      }
      setChecking(false);
    });

    return () => unsub();
  }, [pathname, router]);

  if (checking || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-emerald-700">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}