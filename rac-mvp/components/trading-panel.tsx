import { TradeSide } from "@/lib/types";

export function TradingPanel({
  currentPrice,
  signal,
  tradeAmount,
  onTradeAmountChange,
  onSubmit,
  disabled
}: {
  currentPrice: number;
  signal: string;
  tradeAmount: string;
  onTradeAmountChange: (value: string) => void;
  onSubmit: (side: TradeSide) => void;
  disabled?: boolean;
}) {
  return (
    <section className="card-surface grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-4">
        <div>
          <div className="eyebrow">Trading Protocol simulator</div>
          <h2 className="font-display text-3xl text-ink">Open a mock trade</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-ink/10 bg-white/70 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-smoke">Current price</div>
            <div className="mt-2 font-display text-4xl text-ink">${currentPrice.toFixed(2)}</div>
          </div>
          <div className="rounded-3xl border border-ink/10 bg-white/70 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-smoke">Market tape</div>
            <div className="mt-2 font-display text-3xl text-ink">{signal}</div>
          </div>
        </div>
      </div>
      <div className="space-y-4 rounded-[28px] border border-ink/10 bg-ink p-5 text-sand shadow-card">
        <label className="block text-sm font-semibold uppercase tracking-[0.18em] text-sand/70">
          Trade amount
          <input
            type="number"
            min="1"
            step="1"
            value={tradeAmount}
            onChange={(event) => onTradeAmountChange(event.target.value)}
            className="mt-3 w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-base text-sand outline-none transition focus:border-gold/60"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit("LONG")}
            className="rounded-2xl bg-moss px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Long
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit("SHORT")}
            className="rounded-2xl bg-ember px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Short
          </button>
        </div>
        <p className="text-sm leading-6 text-sand/75">
          Each trade closes immediately against a deterministic mock price move. The history you build here is what the Trading Protocol uses
          to evaluate Trading Reputation Bond eligibility.
        </p>
      </div>
    </section>
  );
}
