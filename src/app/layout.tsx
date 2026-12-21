import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import AuthGuard from "@/components/AuthGuard";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Homebase Pramuka MTsN 10 Kuningan",
  description:
    "Sistem Administrasi & Akreditasi Gugus Depan 32.045 / 32.046 MTsN 10 Kuningan",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-zinc-100 text-zinc-900 antialiased`}
        suppressHydrationWarning
      >
        <div className="mx-auto min-h-screen max-w-5xl bg-zinc-50 pb-20 shadow-sm">
          <AuthGuard>{children}</AuthGuard>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}