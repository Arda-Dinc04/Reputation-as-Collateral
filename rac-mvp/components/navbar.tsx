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
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-sand/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <div>
          <div className="font-display text-lg font-semibold tracking-[0.28em] text-ink">RAC MVP</div>
          <div className="text-xs uppercase tracking-[0.22em] text-smoke">Reputation as collateral</div>
        </div>
        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold text-smoke transition hover:bg-ink hover:text-sand",
                pathname === link.href && "bg-ink text-sand"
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
