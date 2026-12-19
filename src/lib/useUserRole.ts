"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type UserRole = "pembina" | "anggota" | "asesor" | null;

export function useUserRole() {
  const [role, setRole] = useState<UserRole>(null);
  const [active, setActive] = useState<boolean>(true);
  const [uid, setUid] = useState<string | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setRole(null);
        setActive(false);
        setUid(null);
        setLoadingRole(false);
        return;
      }

      setUid(user.uid);
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setRole((data.role as UserRole) || "anggota");
          setActive(data.active !== false);
        } else {
          setRole("anggota");
          setActive(true);
        }
      } catch {
        setRole("anggota");
        setActive(true);
      } finally {
        setLoadingRole(false);
      }
    });

    return () => unsub();
  }, []);

  return {
    role,
    active,
    uid,
    loadingRole,
    isPembina: role === "pembina",
    isAnggota: role === "anggota",
    isAsesor: role === "asesor",
  };
}