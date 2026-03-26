import Link from "next/link";

import { WalletConnect } from "@/components/wallet-connect";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden pixel-panel pixel-grid bg-[#f5d76a] p-1">
        <div className="pixel-scanlines relative grid min-h-[540px] gap-8 bg-[#f8f0d5] px-6 py-8 lg:grid-cols-[1.25fr_0.75fr] lg:px-10 lg:py-10">
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-ink/60">Start on cross-protocol trust</div>
              <h1 className="max-w-4xl font-mono text-4xl font-black uppercase leading-none tracking-[0.08em] text-ink md:text-6xl">
                Earn your rep.
                <br />
                Unlock the bank.
              </h1>
              <p className="max-w-3xl font-mono text-sm font-bold uppercase leading-8 tracking-[0.08em] text-ink/75 md:text-base">
                RAC turns trading performance into a game-like trust credential. Clear the Trading Protocol, mint a Reputation Bond, then
                take that credential into the Borrowing Protocol for better financial power-ups.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <HudTile label="Player objective" value="Trade -> qualify -> mint -> borrow" />
              <HudTile label="Trust primitive" value="Non-transferable, slashable, expiring RB" />
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/trading" className="pixel-button bg-[#ff7f50]">
                Enter trading zone
              </Link>
              <Link href="/reputation" className="pixel-button bg-[#7ed7ff]">
                View current RB
              </Link>
              <Link href="/lending" className="pixel-button bg-[#ffe38a]">
                Open borrowing bank
              </Link>
              <Link href="/agents" className="pixel-button bg-[#d0c1ff]">
                Future agents
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="pixel-panel border-2 border-ink bg-[#181513] p-5 text-sand">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#f5d76a]">Player two // wallet access</div>
              <h2 className="mt-4 font-mono text-3xl font-black uppercase leading-tight">Insert wallet to continue</h2>
              <p className="mt-4 text-sm leading-7 text-sand/75">
                Connect a wallet, build a run on the Trading Protocol, and turn that run into a live Reputation Bond the Borrowing
                Protocol can read.
              </p>
              <div className="mt-6">
                <WalletConnect />
              </div>
            </div>

            <div className="pixel-panel border-2 border-ink bg-[#6c57ff] p-5 text-white">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-white/70">Level select</div>
              <div className="mt-4 grid gap-3">
                <StageCard code="01" title="Trading Protocol" text="Stack enough clean trades to earn your bond." />
                <StageCard code="02" title="Current RB" text="Show active status, expiry window, and slash risk." />
                <StageCard code="03" title="Borrowing Protocol" text="Cash in the bond for better capital access." />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pixel-panel pixel-grid border-2 border-ink bg-[#fff5d8] p-5 md:p-7">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-ink/60">Gameplay loop</div>
            <h2 className="mt-2 font-mono text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
              What the system is actually doing
            </h2>
          </div>
          <p className="max-w-xl font-mono text-sm font-bold uppercase leading-7 tracking-[0.06em] text-smoke">
            The user or bot proves itself through trading performance. That run turns into a machine-readable bond, and the bond unlocks
            better permissions everywhere else.
          </p>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.1fr_auto_1fr_auto_1fr] xl:items-center">
          <DiagramCard
            accent="bg-[#f5d76a]"
            title="User / Bot Trades"
            lines={[
              "Executes on the Trading Protocol",
              "Builds PnL, win rate, and drawdown history",
              "Stays inside risk rules"
            ]}
          />

          <DiagramArrow label="qualifies" />

          <DiagramCard
            accent="bg-[#6be39a]"
            title="Trading RB Issued"
            lines={[
              "Non-transferable trust credential",
              "Time-bounded and slashable",
              "Readable by other systems"
            ]}
            featured
          />

          <DiagramArrow label="unlocks" />

          <div className="grid gap-5">
            <DiagramCard
              accent="bg-[#ffe38a]"
              title="Borrowing Protocol"
              lines={[
                "Better fees",
                "Higher borrow cap",
                "More capital freedom"
              ]}
            />
            <DiagramCard
              accent="bg-[#7ed7ff]"
              title="Trading Tooling"
              lines={[
                "Broader strategy access",
                "More advanced execution modes",
                "Expanded product variety"
              ]}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function HudTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="pixel-panel border-2 border-ink bg-[#fff5d8] p-4">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-smoke">{label}</div>
      <div className="mt-3 font-mono text-lg font-black uppercase leading-snug tracking-[0.06em] text-ink">{value}</div>
    </div>
  );
}

function StageCard({ code, title, text }: { code: string; title: string; text: string }) {
  return (
    <div className="pixel-panel border-2 border-white/15 bg-black/20 p-4">
      <div className="flex items-start gap-4">
        <div className="border-2 border-white/20 bg-[#f5d76a] px-2 py-1 font-mono text-xs font-black text-ink">{code}</div>
        <div>
          <div className="font-mono text-sm font-black uppercase tracking-[0.18em]">{title}</div>
          <p className="mt-2 font-mono text-xs font-bold uppercase leading-6 tracking-[0.06em] text-white/75">{text}</p>
        </div>
      </div>
    </div>
  );
}

function DiagramCard({
  title,
  lines,
  accent,
  featured = false
}: {
  title: string;
  lines: string[];
  accent: string;
  featured?: boolean;
}) {
  return (
    <div
      className={`pixel-panel relative border-2 border-ink p-5 ${featured ? "bg-[#181513] text-sand" : "bg-[#fff8e3] text-ink"}`}
    >
      <div className={`mb-4 inline-flex border-2 border-ink px-3 py-1 font-mono text-[11px] font-black uppercase tracking-[0.24em] text-ink ${accent}`}>
        node
      </div>
      <h3 className="font-mono text-2xl font-black uppercase leading-tight">{title}</h3>
      <ul className={`mt-4 space-y-2 font-mono text-xs font-bold uppercase leading-7 tracking-[0.06em] ${featured ? "text-sand/80" : "text-smoke"}`}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

function DiagramArrow({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 xl:flex-col">
      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-ink/55">{label}</div>
      <div className="font-mono text-3xl font-black text-ink xl:rotate-0">-&gt;</div>
    </div>
  );
}
