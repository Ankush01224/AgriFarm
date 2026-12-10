"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/farmer", label: "Farmer" },
  { href: "/worker", label: "Worker" },
  { href: "/buyer", label: "Buyer" },
  { href: "/buyer-trader", label: "Trader" },
  { href: "/kisanai", label: "KisanAI" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-white/10">
      <div className="flex items-center justify-between gap-6 px-4 py-3 max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
            <svg aria-hidden="true" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20V10" />
              <path d="M12 13c-4 0-6-2.5-6-6 3.5 0 6 2 6 6Z" />
              <path d="M12 10c0-3.5 2.5-6 6-6 0 4-2 6-6 6Z" />
            </svg>
          </div>
          <span className="font-display-lg font-bold text-lg text-white">AgriFarm</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "text-emerald-400 bg-emerald-500/10" : "text-[#bbcabf] hover:text-[#4edea3] hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot"></span>
            <span className="text-xs font-medium text-emerald-400">APMC Live</span>
          </div>
          <button aria-label="View notifications" className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
            <span className="material-symbols-outlined text-[#bbcabf] text-xl">notifications</span>
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"></span>
          </button>
          <div className="flex items-center gap-2 pl-3 border-l border-white/10">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-sm">person</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-white">Farmer User</p>
              <p className="text-[10px] text-[#bbcabf]">Verified</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
