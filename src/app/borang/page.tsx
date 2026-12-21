"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Folder,
  FileText,
  Plus,
  ExternalLink,
  X,
  CheckCircle2,
  Loader2,
  Star,
  RotateCcw,
} from "lucide-react";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteField,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BORANG_MASTER, KATEGORI_LIST, BorangItem } from "@/data/borangMaster";

interface BuktiDoc {
  id: string;
  judul: string;
  drive_url: string;
  tahun_ajaran: string;
}

function BorangContent() {
  const searchParams = useSearchParams();
  const initialKat = searchParams.get("kategori") || "01";
  const [activeKat, setActiveKat] = useState<string>(initialKat);
  const [selectedItem, setSelectedItem] = useState<BorangItem | null>(null);
  const [skorMap, setSkorMap] = useState<Record<string, number>>({});
  const [buktiList, setBuktiList] = useState<BuktiDoc[]>([]);
  const [loadingBukti, setLoadingBukti] = useState(false);

  // Form state tambah bukti Drive
  const [skorAktif, setSkorAktif] = useState<number>(0);
  const [savingSkor, setSavingSkor] = useState(false);
  const [judulBukti, setJudulBukti] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [tahunAjaran, setTahunAjaran] = useState("2026/2027");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const filteredItems = BORANG_MASTER.filter((i) => i.kategori === activeKat);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingDrive, setUploadingDrive] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState("");

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        const base64 = res.includes(",") ? res.split(",")[1] : res;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleUploadKeDrive = async () => {
    const uploadUrl = process.env.NEXT_PUBLIC_DRIVE_UPLOAD_URL;
    if (!uploadUrl) {
      setErrorMsg("URL Google Apps Script belum diatur di .env.local / Vercel.");
      return;
    }
    if (!selectedFile || !selectedItem) return;

    setUploadingDrive(true);
    setErrorMsg("");
    try {
      const base64 = await fileToBase64(selectedFile);
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          fileName: `${selectedItem.kode}_${selectedFile.name}`,
          mimeType: selectedFile.type,
          base64,
          folderName: selectedItem.kode,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setErrorMsg(`Gagal upload ke Drive: ${data.error}`);
        return;
      }

      // Isi otomatis kolom judul & link Drive
      setDriveUrl(data.driveUrl);
      if (!judulBukti.trim()) {
        setJudulBukti(selectedFile.name.replace(/\.[^/.]+$/, ""));
      }
      setSelectedFile(null);
      setUploadSuccessMsg(
        `File "${data.fileName}" berhasil diunggah ke folder ${selectedItem.kode} di Google Drive. Jangan lupa klik "Simpan Bukti" agar link tercatat di borang.`
      );
    } catch {
      setErrorMsg("Gagal terhubung ke Google Drive. Coba ulangi beberapa saat.");
    } finally {
      setUploadingDrive(false);
    }
  };

  // Muat ringkasan skor semua butir untuk ditampilkan di daftar folder
  useEffect(() => {
    const fetchAllSkor = async () => {
      try {
        const snap = await getDocs(collection(db, "borang_instrumen"));
        const map: Record<string, number> = {};
        snap.docs.forEach((d) => {
          const val = Number(d.data().skor || 0);
          if (val > 0) map[d.id] = val;
        });
        setSkorMap(map);
      } catch {
        // Abaikan jika belum login
      }
    };
    fetchAllSkor();
  }, []);

  // Ambil skor & bukti saat salah satu butir dibuka
  useEffect(() => {
    if (!selectedItem) return;
    const fetchDetail = async () => {
      setLoadingBukti(true);
      setErrorMsg("");
      try {
        const itemSnap = await getDoc(doc(db, "borang_instrumen", selectedItem.kode));
        setSkorAktif(itemSnap.exists() ? Number(itemSnap.data().skor || 0) : 0);

        const ref = collection(db, "borang_instrumen", selectedItem.kode, "bukti");
        const q = query(ref, orderBy("created_at", "desc"));
        const snap = await getDocs(q);
        setBuktiList(
          snap.docs.map((d) => ({
            id: d.id,
            judul: d.data().judul || "",
            drive_url: d.data().drive_url || "",
            tahun_ajaran: d.data().tahun_ajaran || "",
          }))
        );
      } catch {
        setErrorMsg("Belum bisa membaca data (pastikan sudah login & Rules sesuai).");
        setBuktiList([]);
      } finally {
        setLoadingBukti(false);
      }
    };
    fetchDetail();
  }, [selectedItem]);

  const handleSimpanSkor = async (nilai: number) => {
    if (!selectedItem) return;
    setSavingSkor(true);
    setErrorMsg("");
    try {
      await setDoc(
        doc(db, "borang_instrumen", selectedItem.kode),
        {
          kode: selectedItem.kode,
          kategori: selectedItem.kategori,
          skor: nilai,
          updated_at: serverTimestamp(),
        },
        { merge: true }
      );
      setSkorAktif(nilai);
      setSkorMap((prev) => ({ ...prev, [selectedItem.kode]: nilai }));
    } catch {
      setErrorMsg("Gagal menyimpan skor. Pastikan Anda sudah login.");
    } finally {
      setSavingSkor(false);
    }
  };

  const handleHapusSkor = async () => {
    if (!selectedItem || skorAktif === 0) return;
    setSavingSkor(true);
    setErrorMsg("");
    try {
      await updateDoc(doc(db, "borang_instrumen", selectedItem.kode), {
        skor: deleteField(),
        updated_at: serverTimestamp(),
      });
      setSkorAktif(0);
      setSkorMap((prev) => {
        const next = { ...prev };
        delete next[selectedItem.kode];
        return next;
      });
    } catch {
      setErrorMsg("Gagal menghapus skor. Pastikan Anda login sebagai Pembina.");
    } finally {
      setSavingSkor(false);
    }
  };

  const handleSimpanBukti = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !judulBukti.trim() || !driveUrl.trim()) return;
    setSaving(true);
    setErrorMsg("");
    try {
      const ref = collection(db, "borang_instrumen", selectedItem.kode, "bukti");
      const docRef = await addDoc(ref, {
        judul: judulBukti.trim(),
        drive_url: driveUrl.trim(),
        tahun_ajaran: tahunAjaran,
        created_at: serverTimestamp(),
      });
      setBuktiList((prev) => [
        {
          id: docRef.id,
          judul: judulBukti.trim(),
          drive_url: driveUrl.trim(),
          tahun_ajaran: tahunAjaran,
        },
        ...prev,
      ]);
      setJudulBukti("");
      setDriveUrl("");
    } catch {
      setErrorMsg("Gagal menyimpan. Pastikan sudah login sebagai Pembina/Dewan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="p-4 space-y-4">
      <header className="pt-2">
        <p className="text-xs font-medium text-red-800">Home Data Akreditasi</p>
        <h1 className="text-lg font-bold text-zinc-900">Borang Gugus Depan</h1>
      </header>

      {/* Tab Kategori 01 - 04 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {KATEGORI_LIST.map((kat) => {
          const isActive = activeKat === kat.kode;
          return (
            <button
              key={kat.kode}
              onClick={() => setActiveKat(kat.kode)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-red-800 text-white shadow-xs"
                  : "bg-white text-zinc-600 border border-zinc-200 hover:border-red-300"
              }`}
            >
              {kat.kode} • {kat.nama.split(" ")[0]}
            </button>
          );
        })}
      </div>

      {/* Daftar Butir Borang */}
      <div className="space-y-2">
        {filteredItems.map((item) => {
          const skor = skorMap[item.kode] || 0;
          return (
            <button
              key={item.kode}
              onClick={() => setSelectedItem(item)}
              className="flex w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 text-left transition hover:border-red-300 active:scale-[0.99]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Folder className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-red-800">
                  {item.kode} • {item.subKategori}
                </p>
                <p className="truncate text-xs font-semibold text-zinc-800">
                  {item.judul}
                </p>
              </div>
              {skor > 0 ? (
                <span className="shrink-0 rounded-lg bg-red-100 px-2 py-1 text-[11px] font-bold text-red-900">
                  {skor}/4
                </span>
              ) : (
                <Plus className="h-4 w-4 shrink-0 text-zinc-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Modal Detail, Skor Self-Assessment & Upload Link Drive */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-800">
                  {selectedItem.kode}
                </span>
                <h2 className="mt-1 text-sm font-bold text-zinc-900">
                  {selectedItem.judul}
                </h2>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <p className="mt-3 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800">
                {errorMsg}
              </p>
            )}

            {/* Pemilih Skor Self-Assessment */}
            <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="flex items-center gap-1 text-xs font-semibold text-zinc-700">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Skor Self-Assessment
                </p>
                <div className="flex items-center gap-2">
                  {savingSkor && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-red-800" />
                  )}
                  {skorAktif > 0 && !savingSkor && (
                    <button
                      type="button"
                      onClick={handleHapusSkor}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-semibold text-red-700 hover:bg-red-100 transition"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Hapus Skor
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleSimpanSkor(n)}
                    disabled={savingSkor}
                    className={`rounded-xl py-2 text-xs font-bold transition ${
                      skorAktif === n
                        ? "bg-red-800 text-white shadow-xs"
                        : "border border-zinc-200 bg-white text-zinc-700 hover:border-emerald-400"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Form Tambah Bukti Link Google Drive */}
            <form onSubmit={handleSimpanBukti} className="mt-4 space-y-2.5 border-b border-zinc-100 pb-4">
              <p className="text-xs font-semibold text-zinc-700">Tambah Link Bukti (Google Drive)</p>
              <input
                type="text"
                placeholder="Judul dokumen (mis: Presensi Semester Ganjil)"
                value={judulBukti}
                onChange={(e) => setJudulBukti(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs focus:border-red-700 focus:outline-none"
              />
              <div className="rounded-xl border border-dashed border-emerald-300 bg-red-50/50 p-2.5 space-y-2">
                <p className="text-[11px] font-semibold text-red-900">
                  Upload File Langsung ke Google Drive (Otomatis Folder {selectedItem.kode})
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="min-w-0 flex-1 text-[11px] text-zinc-600 file:mr-2 file:rounded-lg file:border-0 file:bg-red-800 file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleUploadKeDrive}
                    disabled={!selectedFile || uploadingDrive}
                    className="shrink-0 rounded-lg bg-red-800 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-900 disabled:opacity-50"
                  >
                    {uploadingDrive ? "Mengunggah..." : "Upload"}
                  </button>
                </div>
              </div>
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs focus:border-red-700 focus:outline-none"
              />
              <div className="flex gap-2">
                <select
                  value={tahunAjaran}
                  onChange={(e) => setTahunAjaran(e.target.value)}
                  className="rounded-xl border border-zinc-200 px-3 py-2 text-xs focus:border-red-700 focus:outline-none"
                >
                  <option value="2026/2027">2026/2027</option>
                  <option value="2025/2026">2025/2026</option>
                  <option value="2024/2025">2024/2025</option>
                </select>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-800 px-3 py-2 text-xs font-semibold text-white hover:bg-red-900 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  Simpan Bukti
                </button>
              </div>
            </form>

            {/* Daftar Bukti Tersimpan */}
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-zinc-700">
                Daftar Bukti ({buktiList.length})
              </p>
              {loadingBukti ? (
                <div className="flex items-center justify-center py-6 text-zinc-400">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : buktiList.length === 0 ? (
                <p className="py-4 text-center text-xs text-zinc-400">
                  Belum ada bukti dukung untuk butir ini.
                </p>
              ) : (
                buktiList.map((b) => (
                  <a
                    key={b.id}
                    href={b.drive_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-xl border border-zinc-200 p-2.5 hover:border-red-300"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-red-800" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-zinc-800">
                        {b.judul}
                      </p>
                      <p className="text-[10px] text-zinc-500">TA {b.tahun_ajaran}</p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {/* Pop-up Sukses Upload Google Drive */}
      {uploadSuccessMsg && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xs space-y-3 rounded-3xl bg-white p-5 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-800">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="text-sm font-bold text-zinc-900">Upload Berhasil</h3>
            <p className="text-xs leading-relaxed text-zinc-600">
              {uploadSuccessMsg}
            </p>
            <button
              type="button"
              onClick={() => setUploadSuccessMsg("")}
              className="w-full rounded-xl bg-red-800 py-2.5 text-xs font-semibold text-white transition hover:bg-red-900"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function BorangPage() {
  return (
    <Suspense fallback={<div className="p-4 text-xs text-zinc-500">Memuat borang...</div>}>
      <BorangContent />
    </Suspense>
  );
}