import type { BorrowPosition, BorrowTerms } from "@/lib/types";
import { formatFeeBps } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export function LendingTermsCard({
  terms,
  position,
  borrowAmount,
  repayAmount,
  onBorrowAmountChange,
  onRepayAmountChange,
  eligible,
  canRepay,
  onBorrow,
  onRepay,
  isBorrowing,
  isRepaying,
  actionMessage,
  demoMode
}: {
  terms: BorrowTerms;
  position: BorrowPosition;
  borrowAmount: string;
  repayAmount: string;
  onBorrowAmountChange: (value: string) => void;
  onRepayAmountChange: (value: string) => void;
  eligible: boolean;
  canRepay: boolean;
  onBorrow: () => void;
  onRepay: () => void;
  isBorrowing?: boolean;
  isRepaying?: boolean;
  actionMessage?: string;
  demoMode?: boolean;
}) {
  return (
    <section className="card-surface space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="eyebrow">Borrowing Protocol (Bank)</div>
          <h2 className="font-display text-3xl text-ink">Current borrowing terms</h2>
        </div>
        <StatusBadge label={terms.premium ? "Premium" : "Default"} />
      </div>
      <div className="grid gap-4 md:grid-cols-5">
        <Metric label="Borrow cap" value={terms.borrowCap.toString()} />
        <Metric label="Fee rate" value={formatFeeBps(terms.feeBps)} />
        <Metric label="Borrowed" value={position.borrowed.toString()} />
        <Metric label="Remaining" value={position.remainingCapacity.toString()} />
        <Metric label="Mode" value={terms.premium ? "Premium" : "Default"} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1.2fr]">
        <label className="pixel-subpanel p-4 text-sm font-semibold text-ink">
          Borrow amount
          <input
            type="number"
            min="0"
            step="1"
            value={borrowAmount}
            onChange={(event) => onBorrowAmountChange(event.target.value)}
            className="mt-3 w-full border-2 border-ink bg-sand px-4 py-3 outline-none transition focus:border-ink/40"
          />
          <button
            type="button"
            onClick={onBorrow}
            disabled={!eligible || isBorrowing}
            className="mt-4 w-full border-2 border-ink bg-ink px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-sand transition hover:bg-ember disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBorrowing ? "Submitting..." : "Borrow now"}
          </button>
        </label>
        <label className="pixel-subpanel p-4 text-sm font-semibold text-ink">
          Repay amount
          <input
            type="number"
            min="0"
            step="1"
            value={repayAmount}
            onChange={(event) => onRepayAmountChange(event.target.value)}
            className="mt-3 w-full border-2 border-ink bg-sand px-4 py-3 outline-none transition focus:border-ink/40"
          />
          <button
            type="button"
            onClick={onRepay}
            disabled={!canRepay || isRepaying}
            className="mt-4 w-full border-2 border-black/20 bg-moss px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRepaying ? "Submitting..." : "Pay back"}
          </button>
        </label>
        <div className="pixel-panel border-2 border-ink bg-ink p-5 text-sand">
          <div className="text-xs uppercase tracking-[0.18em] text-sand/60">Cross-protocol effect</div>
          <div className="mt-2 font-display text-2xl">{eligible ? "Eligible at current amount" : "Above current cap"}</div>
          <p className="mt-3 text-sm leading-7 text-sand/75">
            {demoMode
              ? "Demo Mode mirrors the live RB logic locally. A valid bond activates the premium cap and fee, while slashing or expiry reverts new borrowing capacity to default."
              : "The Borrowing Protocol reads the Trading Reputation Bond onchain. A valid bond activates the premium cap and fee. A slashed or expired bond reverts new borrowing capacity to default."}
          </p>
          {actionMessage ? <p className="mt-3 text-sm leading-7 text-sand/75">{actionMessage}</p> : null}
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="pixel-subpanel p-4">
      <div className="text-xs uppercase tracking-[0.18em] text-smoke">{label}</div>
      <div className="mt-2 font-display text-3xl text-ink">{value}</div>
    </div>
  );
}
