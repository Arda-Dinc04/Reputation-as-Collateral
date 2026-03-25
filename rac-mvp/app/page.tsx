import Link from "next/link";

import { WalletConnect } from "@/components/wallet-connect";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="card-surface grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="eyebrow">Blockchain class MVP</div>
          <h1 className="max-w-4xl font-display text-5xl leading-tight text-ink md:text-6xl">
            Earn trading reputation on the Trading Protocol. Use it inside the Borrowing Protocol (Bank).
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-smoke">
            RAC demonstrates a narrow cross-protocol reputation loop: simulated trading qualifies a wallet for a non-transferable,
            expiring, slashable Trading Reputation Bond, and a separate borrowing protocol grants better terms only while that bond stays
            valid.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/trading" className="action-link bg-ink text-sand hover:bg-ember hover:text-white">
              Start trading
            </Link>
            <Link href="/reputation" className="action-link">
              View reputation
            </Link>
            <Link href="/lending" className="action-link">
              View lending terms
            </Link>
          </div>
        </div>
        <div className="rounded-[32px] border border-ink/10 bg-ink p-6 text-sand shadow-card">
          <div className="eyebrow text-sand/55">Wallet</div>
          <h2 className="mt-3 font-display text-3xl">Connect to run the demo</h2>
          <p className="mt-4 text-sm leading-7 text-sand/75">
            Connect a wallet, build trading history, mint the Trading RB from the admin panel, then see the Borrowing Protocol switch from
            default to premium borrowing terms.
          </p>
          <div className="mt-6">
            <WalletConnect />
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <FlowCard
          step="01"
          title="Mock trading"
          description="Create a readable history of long and short trades, then evaluate win rate, PnL, and drawdown against fixed eligibility rules."
        />
        <FlowCard
          step="02"
          title="Trading Reputation Bond"
          description="The Trading Protocol issues one non-transferable bond per wallet. The bond expires and can be slashed if risk behavior deteriorates."
        />
        <FlowCard
          step="03"
          title="Lending perks"
          description="The Borrowing Protocol reads the bond onchain and applies either default or premium borrow terms. Slash or expiry removes the premium path."
        />
      </section>
    </div>
  );
}

function FlowCard({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="card-surface space-y-4">
      <div className="font-display text-5xl text-ember">{step}</div>
      <h3 className="font-display text-3xl text-ink">{title}</h3>
      <p className="text-sm leading-7 text-smoke">{description}</p>
    </div>
  );
}
