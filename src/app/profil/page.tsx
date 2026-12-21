"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  getDocs,
  updateDoc,
  collection,
  orderBy,
  query,
} from "firebase/firestore";
import {
  LogOut,
  LogIn,
  Save,
  Loader2,
  Shield,
  Building2,
  Users,
} from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { useUserRole, UserRole } from "@/lib/useUserRole";

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: Exclude<UserRole, null>;
  active: boolean;
}

export default function ProfilPage() {
  const router = useRouter();
  const { role: myRole, isPembina } = useUserRole();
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
    kamabigus_nama: "",
    kamabigus_nip: "",
    kagudep_nama: "",
    kagudep_nta: "",
    pembina_pa_nama: "Imam Ahmad Turmudzi, S.Pd.I.",
    pembina_pa_nta: "",
    pembina_pi_nama: "Nurliza Mustika, S.Pd.",
    pembina_pi_nta: "",
  });

  // State Kelola Pengguna (khusus Pembina)
  const [usersList, setUsersList] = useState<UserAccount[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userMsg, setUserMsg] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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

  // Muat daftar pengguna jika yang login adalah Pembina
  useEffect(() => {
    if (!isPembina) return;
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const q = query(collection(db, "users"), orderBy("name", "asc"));
        const snap = await getDocs(q);
        setUsersList(
          snap.docs.map((d) => ({
            id: d.id,
            name: d.data().name || "Tanpa Nama",
            email: d.data().email || "",
            role: (d.data().role as Exclude<UserRole, null>) || "anggota",
            active: d.data().active !== false,
          }))
        );
      } catch {
        // Fallback tanpa orderBy jika ada dokumen tanpa field name
        try {
          const snap = await getDocs(collection(db, "users"));
          setUsersList(
            snap.docs.map((d) => ({
              id: d.id,
              name: d.data().name || "Tanpa Nama",
              email: d.data().email || "",
              role: (d.data().role as Exclude<UserRole, null>) || "anggota",
              active: d.data().active !== false,
            }))
          );
        } catch {
          setUserMsg("Gagal memuat daftar pengguna.");
        }
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, [isPembina]);

  const handleUbahRole = async (
    targetUid: string,
    newRole: Exclude<UserRole, null>
  ) => {
    setUpdatingId(targetUid);
    setUserMsg("");
    try {
      await updateDoc(doc(db, "users", targetUid), { role: newRole });
      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUid ? { ...u, role: newRole } : u))
      );
      setUserMsg("Peran pengguna berhasil diperbarui.");
    } catch {
      setUserMsg("Gagal memperbarui peran. Pastikan Rules mengizinkan Pembina.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (target: UserAccount) => {
    setUpdatingId(target.id);
    setUserMsg("");
    const nextActive = !target.active;
    try {
      await updateDoc(doc(db, "users", target.id), { active: nextActive });
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === target.id ? { ...u, active: nextActive } : u
        )
      );
      setUserMsg(
        `Akun ${target.name} berhasil ${nextActive ? "diaktifkan" : "dinonaktifkan"}.`
      );
    } catch {
      setUserMsg("Gagal mengubah status akun.");
    } finally {
      setUpdatingId(null);
    }
  };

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
        <p className="text-xs font-medium text-red-800">Pengaturan Sistem</p>
        <h1 className="text-lg font-bold text-zinc-900">Profil & Identitas Gudep</h1>
      </header>

      {/* Kartu Status Akun */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        {user ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-800">
                <Shield className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-bold text-zinc-900">
                    {user.displayName || "Pengguna"}
                  </p>
                  {myRole && (
                    <span className="shrink-0 rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-800">
                      {myRole}
                    </span>
                  )}
                </div>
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
              className="flex items-center gap-1.5 rounded-xl bg-red-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-900"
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
          <Building2 className="h-4 w-4 text-red-800" />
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
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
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
              className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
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
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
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
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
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
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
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
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-100 pt-3">
          <p className="mb-2 text-[11px] font-bold text-red-800">
            Pejabat Penanda Tangan Laporan (Otomatis di PDF)
          </p>
          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-zinc-600">
                  Nama Pembina Putera (32.045)
                </label>
                <input
                  type="text"
                  value={gudep.pembina_pa_nama}
                  onChange={(e) =>
                    setGudep({ ...gudep, pembina_pa_nama: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600">
                  NTA / NIP Pembina Putera
                </label>
                <input
                  type="text"
                  value={gudep.pembina_pa_nta}
                  onChange={(e) =>
                    setGudep({ ...gudep, pembina_pa_nta: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-zinc-600">
                  Nama Pembina Puteri (32.046)
                </label>
                <input
                  type="text"
                  value={gudep.pembina_pi_nama}
                  onChange={(e) =>
                    setGudep({ ...gudep, pembina_pi_nama: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600">
                  NTA / NIP Pembina Puteri
                </label>
                <input
                  type="text"
                  value={gudep.pembina_pi_nta}
                  onChange={(e) =>
                    setGudep({ ...gudep, pembina_pi_nta: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-zinc-600">
                  Nama Kamabigus
                </label>
                <input
                  type="text"
                  value={gudep.kamabigus_nama}
                  onChange={(e) =>
                    setGudep({ ...gudep, kamabigus_nama: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-600">
                  NIP Kamabigus
                </label>
                <input
                  type="text"
                  value={gudep.kamabigus_nip}
                  onChange={(e) =>
                    setGudep({ ...gudep, kamabigus_nip: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-zinc-600">
                    Nama Ketua Gudep (Kagudep)
                  </label>
                  <input
                    type="text"
                    placeholder="Nama lengkap & gelar"
                    value={gudep.kagudep_nama}
                    onChange={(e) =>
                      setGudep({ ...gudep, kagudep_nama: e.target.value })
                    }
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-zinc-600">
                    NTA / NIP Ketua Gudep
                  </label>
                  <input
                    type="text"
                    placeholder="Opsional"
                    value={gudep.kagudep_nta}
                    onChange={(e) =>
                      setGudep({ ...gudep, kagudep_nta: e.target.value })
                    }
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 focus:border-red-700 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {pesan && (
          <p className="rounded-xl bg-red-50 p-2.5 text-xs font-medium text-red-900">
            {pesan}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || !user || !isPembina}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          Simpan Identitas Gudep
        </button>
      </form>

      {/* Panel Kelola Pengguna (Khusus Pembina) */}
      {isPembina && (
        <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-red-800" />
              <h2 className="text-xs font-bold text-zinc-800">
                Kelola Akses Pengguna ({usersList.length})
              </h2>
            </div>
            {loadingUsers && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-red-800" />
            )}
          </div>

          <p className="text-[11px] text-zinc-500">
            Minta pembina puteri atau asesor login sekali dengan akun Google,
            lalu ubah perannya di sini.
          </p>

          {userMsg && (
            <p className="rounded-xl bg-red-50 p-2.5 text-xs font-medium text-red-900">
              {userMsg}
            </p>
          )}

          <div className="space-y-2">
            {usersList.map((u) => {
              const isMe = u.id === user?.uid;
              const isBusy = updatingId === u.id;
              return (
                <div
                  key={u.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                    u.active
                      ? "border-zinc-200 bg-zinc-50"
                      : "border-red-200 bg-red-50/50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-zinc-900">
                      {u.name} {isMe && <span className="text-red-800">(Anda)</span>}
                    </p>
                    <p className="truncate text-[10px] text-zinc-500">
                      {u.email}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <select
                      value={u.role}
                      disabled={isMe || isBusy}
                      onChange={(e) =>
                        handleUbahRole(
                          u.id,
                          e.target.value as Exclude<UserRole, null>
                        )
                      }
                      className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium focus:border-red-700 focus:outline-none disabled:opacity-60"
                    >
                      <option value="pembina">Pembina</option>
                      <option value="bendahara">Bendahara DP</option>
                      <option value="sekretaris">Sekretaris DP</option>
                      <option value="pengawas">Pengawas (Kamabigus/Kagudep)</option>
                      <option value="asesor">Asesor</option>
                    </select>

                    {!isMe && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(u)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition disabled:opacity-50 ${
                          u.active
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-red-100 text-red-700 hover:bg-red-200"
                        }`}
                      >
                        {u.active ? "Aktif" : "Nonaktif"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}