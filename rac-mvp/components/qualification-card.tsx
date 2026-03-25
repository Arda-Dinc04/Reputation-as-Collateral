import {
  MAX_QUALIFYING_DRAWDOWN,
  MIN_TOTAL_PNL,
  MIN_TRADES,
  MIN_WIN_RATE,
  SLASH_DRAWDOWN_THRESHOLD
} from "@/lib/constants";
import type { WalletMetrics } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export function QualificationCard({ metrics }: { metrics: WalletMetrics }) {
  const checks = [
    { label: `Trades >= ${MIN_TRADES}`, passed: metrics.totalTrades >= MIN_TRADES, value: metrics.totalTrades.toString() },
    { label: `Win rate >= ${MIN_WIN_RATE}%`, passed: metrics.winRate >= MIN_WIN_RATE, value: formatPercent(metrics.winRate) },
    { label: `Total PnL > ${MIN_TOTAL_PNL}`, passed: metrics.totalPnl > MIN_TOTAL_PNL, value: formatCurrency(metrics.totalPnl) },
    {
      label: `Max drawdown <= ${MAX_QUALIFYING_DRAWDOWN}%`,
      passed: metrics.maxDrawdown <= MAX_QUALIFYING_DRAWDOWN,
      value: formatPercent(metrics.maxDrawdown)
    },
    { label: "No violation flag", passed: !metrics.violationFlag, value: metrics.violationFlag ? "Flagged" : "Clean" }
  ];

  return (
    <section className="card-surface space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="eyebrow">Qualification</div>
          <h2 className="font-display text-3xl text-ink">Trading RB thresholds</h2>
        </div>
        <StatusBadge label={metrics.qualifiesForRB ? "Qualified" : "Not Qualified"} />
      </div>
      <div className="space-y-3">
        {checks.map((check) => (
          <div key={check.label} className="flex items-center justify-between gap-4 rounded-3xl border border-ink/10 bg-white/60 px-4 py-4">
            <div>
              <div className="font-semibold text-ink">{check.label}</div>
              <div className="text-sm text-smoke">Current: {check.value}</div>
            </div>
            <StatusBadge label={check.passed ? "Qualified" : "Invalid"} />
          </div>
        ))}
      </div>
      <div className="rounded-3xl border border-ember/20 bg-ember/6 px-4 py-4 text-sm text-ink">
        Slash candidate if max drawdown exceeds {SLASH_DRAWDOWN_THRESHOLD}% or an admin manually slashes the bond.
      </div>
    </section>
  );
}
