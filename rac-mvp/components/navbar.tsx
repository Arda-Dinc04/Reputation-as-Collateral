"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { WalletConnect } from "@/components/wallet-connect";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Overview" },
  { href: "/trading", label: "Trading" },
  { href: "/agents", label: "Agents" },
  { href: "/reputation", label: "Reputation" },
  { href: "/lending", label: "Borrowing" },
  { href: "/admin", label: "Admin" }
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-[#efe7d8]/95 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <div>
          <div className="font-display text-3xl uppercase tracking-[0.2em] text-ink">RAC MVP</div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-smoke">Reputation as collateral</div>
        </div>
        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "pixel-subpanel px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-smoke transition hover:border-gold/60 hover:bg-gold/20 hover:text-ink",
                pathname === link.href && "border-gold/70 bg-gold/20 text-ink shadow-[3px_3px_0_0_rgba(245,215,106,0.22)]"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <WalletConnect />
      </div>
    </header>
  );
}
