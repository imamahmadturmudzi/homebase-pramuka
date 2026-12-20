"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type UserRole =
  | "pembina"
  | "bendahara"
  | "sekretaris"
  | "pengawas"
  | "asesor"
  | null;

export function useUserRole() {
  const [role, setRole] = useState<UserRole>(null);
  const [active, setActive] = useState<boolean>(false);
  const [uid, setUid] = useState<string | null>(null);
  const [name, setName] = useState<string>("");
  const [loadingRole, setLoadingRole] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setRole(null);
        setActive(false);
        setUid(null);
        setName("");
        setLoadingRole(false);
        return;
      }

      setUid(user.uid);
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setRole((data.role as UserRole) || "pengawas");
          setActive(data.active === true);
          setName(data.name || user.displayName || "Pengurus");
        } else {
          // Akun baru yang belum didaftarkan/diaktifkan Pembina terkunci
          setRole("pengawas");
          setActive(false);
          setName(user.displayName || "Pengurus");
        }
      } catch {
        setRole(null);
        setActive(false);
        setName("");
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
    name,
    loadingRole,
    isPembina: role === "pembina",
    isBendahara: role === "bendahara",
    isSekretaris: role === "sekretaris",
    isPengawas: role === "pengawas",
    isAsesor: role === "asesor",
    canWriteKas: role === "pembina" || role === "bendahara",
    canWriteLog: role === "pembina" || role === "sekretaris",
  };
}