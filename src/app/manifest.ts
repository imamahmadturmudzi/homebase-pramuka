import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Homebase Pramuka MTsN 10 Kuningan",
    short_name: "Homebase Pramuka",
    description:
      "Sistem Administrasi & Akreditasi Gugus Depan 32.045 / 32.046 MTsN 10 Kuningan",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#991b1b",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}