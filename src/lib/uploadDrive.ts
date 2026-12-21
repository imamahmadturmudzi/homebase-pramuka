export async function uploadFileToDrive(
  file: File,
  kategori: "kas" | "logbook"
): Promise<string> {
  const endpoint = process.env.NEXT_PUBLIC_DRIVE_UPLOAD_KAS_LOG_URL;
  if (!endpoint) {
    throw new Error(
      "URL upload Drive (NEXT_PUBLIC_DRIVE_UPLOAD_KAS_LOG_URL) belum diatur."
    );
  }

  // Konversi file ke Base64
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const cleanBase64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(cleanBase64);
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });

  const payload = {
    kategori,
    filename: `${Date.now()}_${file.name.replace(/\s+/g, "_")}`,
    mimeType: file.type || "application/octet-stream",
    base64,
  };

  // Kirim sebagai text/plain agar tidak terkena CORS preflight di Apps Script
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (json.status !== "ok" || !json.url) {
    throw new Error(json.message || "Gagal mengunggah file ke Google Drive.");
  }

  return json.url as string;
}