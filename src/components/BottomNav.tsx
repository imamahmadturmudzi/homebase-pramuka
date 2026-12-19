"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, FolderKanban, Wallet, UserCog } from "lucide-react";

const navItems = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/anggota", label: "Anggota", icon: Users },
  { href: "/borang", label: "Borang", icon: FolderKanban },
  { href: "/kas-logbook", label: "Kas & Log", icon: Wallet },
  { href: "/profil", label: "Profil", icon: UserCog },
];

export default function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "text-emerald-700"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? "stroke-[2.5]" : ""}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}