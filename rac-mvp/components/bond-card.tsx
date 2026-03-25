import { StatusBadge } from "@/components/status-badge";
import type { BondData } from "@/lib/types";
import { formatDateTime, shortenAddress } from "@/lib/utils";

export function BondCard({ bond, loading, title = "Current RB" }: { bond: BondData | null; loading?: boolean; title?: string }) {
  if (loading) {
    return <section className="card-surface">Loading Trading RB state...</section>;
  }

  if (!bond) {
    return (
      <section className="card-surface space-y-5">
        <div>
          <div className="eyebrow">Trading RB</div>
          <h2 className="font-display text-3xl text-ink">{title}</h2>
        </div>
        <div className="rounded-[28px] border border-dashed border-ink/15 bg-white/40 p-5">
          <div className="text-sm font-semibold text-ink">No active bond found</div>
          <p className="mt-3 max-w-sm text-sm leading-7 text-smoke">
            This wallet does not currently have a minted Trading Reputation Bond, or the bond contract address has not been configured.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="card-surface space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="eyebrow">Trading RB</div>
          <h2 className="font-display text-3xl text-ink">{title}</h2>
        </div>
        <StatusBadge label={bond.expired ? "Expired" : bond.valid ? "Active" : bond.status} />
      </div>
      <div className="space-y-3">
        <Detail label="Token ID" value={bond.tokenId.toString()} />
        <Detail label="Tier" value={bond.tier.toString()} />
        <Detail label="Owner" value={shortenAddress(bond.owner)} />
        <Detail label="Issuer" value={shortenAddress(bond.issuer)} />
        <Detail label="Issued at" value={formatDateTime(bond.issuedAt)} />
        <Detail label="Expiry" value={formatDateTime(bond.expiry)} />
        <Detail label="Status" value={bond.expired ? "Expired" : bond.status} />
        <Detail label="Validity" value={bond.valid ? "Valid" : "Invalid"} />
      </div>
      {bond.slashReason ? (
        <div className="rounded-3xl border border-ember/20 bg-ember/6 px-4 py-4 text-sm leading-7 text-ink">
          <strong>Slash reason:</strong> {bond.slashReason}
        </div>
      ) : null}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-3xl border border-ink/10 bg-white/60 px-4 py-4">
      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-smoke">{label}</div>
      <div className="max-w-[60%] text-right text-sm font-semibold text-ink">{value}</div>
    </div>
  );
}
