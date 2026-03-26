import { StatusBadge } from "@/components/status-badge";
import type { BondData, WalletMetrics } from "@/lib/types";
import { formatCompactDateTime, formatCurrency, shortenAddress } from "@/lib/utils";

export function BondCard({
  bond,
  metrics,
  loading,
  title = "Current RB"
}: {
  bond: BondData | null;
  metrics?: WalletMetrics | null;
  loading?: boolean;
  title?: string;
}) {
  if (loading) {
    return <section className="card-surface">Loading Trading RB state...</section>;
  }

  if (!bond) {
    return (
      <section className="card-surface space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow">Trading credential</div>
            <h2 className="mt-1 font-display text-3xl text-ink">{title}</h2>
          </div>
          <PixelSeal />
        </div>
        <div className="pixel-panel border-2 border-dashed border-ink/30 bg-[#fff1b8] p-5 text-ink">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-smoke">Bond status</div>
          <div className="mt-3 font-display text-4xl leading-none text-ink">Unminted</div>
          <p className="mt-4 max-w-md text-sm leading-7 text-smoke">
            This wallet does not currently hold a Trading Reputation Bond. Qualify on the Trading Protocol, then mint from the admin flow.
          </p>
        </div>
      </section>
    );
  }

  const displayStatus = bond.expired ? "Expired" : bond.valid ? "Active" : bond.status;

  return (
    <section className="card-surface space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="eyebrow">Trading credential</div>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-3xl text-ink">{title}</h2>
            <StatusBadge label={displayStatus} />
          </div>
        </div>
      </div>

      <div className="pixel-panel border-2 border-[#5a4331] bg-[#5a4331] p-5 text-sand">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold/15 pb-4">
          <div className="flex items-center gap-3">
            <PixelSeal compact />
            <div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-sand/60">Trading Reputation Bond</div>
              <div className="mt-1 font-display text-xl leading-none tracking-[0.08em] text-gold">Protocol Credential</div>
            </div>
          </div>
          <div className="inline-flex border border-gold/35 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
            Tier {bond.tier}
          </div>
        </div>

        <div className="grid gap-5 pt-5">
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-[0.22em] text-sand/60">Bond ID</div>
            <div className="font-display text-6xl leading-none tracking-[0.08em] text-gold sm:text-7xl">RB-{bond.tokenId}</div>
            <p className="max-w-md text-sm leading-6 text-sand/72">
              Time-bounded Trading Protocol credential that can unlock premium borrowing access while performance stays in bounds.
            </p>
          </div>
        </div>

        {bond.slashReason ? (
          <div className="mt-5 border border-ember/40 bg-ember/10 px-4 py-3 text-sm leading-6 text-sand">
            <span className="font-semibold uppercase tracking-[0.18em] text-ember">Slash reason</span>
            <div className="mt-2 text-sand/90">{bond.slashReason}</div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile label="Trades" value={metrics ? metrics.totalTrades.toString() : "--"} tone="neutral" />
        <StatTile label="Win rate" value={metrics ? `${metrics.winRate.toFixed(1)}%` : "--"} tone="gold" />
        <StatTile label="PnL" value={metrics ? formatCurrency(metrics.totalPnl) : "--"} tone={metrics && metrics.totalPnl < 0 ? "ember" : "moss"} />
      </div>

      <div className="pixel-subpanel overflow-hidden bg-[#fff6dc]">
        <div className="grid gap-px bg-ink/8 md:grid-cols-2">
          <MetadataItem label="Owner" value={shortenAddress(bond.owner)} />
          <MetadataItem label="Issuer" value={shortenAddress(bond.issuer)} />
          <MetadataItem label="Issued" value={formatCompactDateTime(bond.issuedAt)} />
          <MetadataItem label="Expiry" value={formatCompactDateTime(bond.expiry)} />
        </div>
      </div>
    </section>
  );
}

function PixelSeal({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`pixel-panel flex items-center justify-center border-2 border-ink/80 bg-[#fff1b8] ${compact ? "h-12 w-12" : "h-16 w-16"}`}
    >
      <div className={`grid grid-cols-3 ${compact ? "gap-[2px]" : "gap-[3px]"}`}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cell) => {
          const filled = [0, 2, 4, 6, 8].includes(cell);
          return (
            <div
              key={cell}
              className={`${compact ? "h-2 w-2" : "h-2.5 w-2.5"} border border-ink ${filled ? "bg-gold" : "bg-transparent"}`}
            />
          );
        })}
      </div>
    </div>
  );
}

function StatTile({ label, value, tone }: { label: string; value: string; tone: "neutral" | "gold" | "moss" | "ember" }) {
  const toneClass =
    tone === "gold"
      ? "text-gold"
      : tone === "moss"
        ? "text-moss"
        : tone === "ember"
          ? "text-ember"
          : "text-ink";

  return (
    <div className="pixel-subpanel bg-[#fff4cf] px-4 py-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-smoke">{label}</div>
      <div className={`mt-2 font-display text-4xl leading-none tracking-[0.06em] ${toneClass}`}>{value}</div>
    </div>
  );
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#fff6dc] px-4 py-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-smoke/80">{label}</div>
      <div className="mt-1 text-sm font-semibold text-ink/90">{value}</div>
    </div>
  );
}
