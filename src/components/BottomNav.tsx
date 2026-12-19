"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, FolderKanban, Wallet, User } from "lucide-react";
import { useUserRole } from "@/lib/useUserRole";

export default function BottomNav() {
  const pathname = usePathname();
  const { isAsesor } = useUserRole();

  if (pathname === "/login" || pathname.startsWith("/laporan")) return null;

  const navItems = isAsesor
    ? [
        { href: "/", label: "Beranda", icon: Home },
        { href: "/borang", label: "Borang", icon: FolderKanban },
        { href: "/profil", label: "Profil", icon: User },
      ]
    : [
        { href: "/", label: "Beranda", icon: Home },
        { href: "/anggota", label: "Anggota", icon: Users },
        { href: "/borang", label: "Borang", icon: FolderKanban },
        { href: "/kas-logbook", label: "Kas & Log", icon: Wallet },
        { href: "/profil", label: "Profil", icon: User },
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium transition ${
                active ? "text-emerald-700" : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}