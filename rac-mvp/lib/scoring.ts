import {
  MAX_QUALIFYING_DRAWDOWN,
  MIN_TOTAL_PNL,
  MIN_TRADES,
  MIN_WIN_RATE,
  MOCK_STARTING_BALANCE,
  SLASH_DRAWDOWN_THRESHOLD
} from "@/lib/constants";
import type { Trade, WalletMetrics } from "@/lib/types";

export function calculateWalletMetrics(trades: Trade[]): WalletMetrics {
  const closedTrades = [...trades].sort((left, right) => left.closedAt - right.closedAt);
  const totalTrades = closedTrades.length;
  const wins = closedTrades.filter((trade) => trade.pnl > 0).length;
  const losses = totalTrades - wins;
  const totalPnl = closedTrades.reduce((sum, trade) => sum + trade.pnl, 0);
  const winRate = totalTrades === 0 ? 0 : (wins / totalTrades) * 100;

  let equity = MOCK_STARTING_BALANCE;
  let peak = MOCK_STARTING_BALANCE;
  let maxDrawdown = 0;

  for (const trade of closedTrades) {
    equity += trade.pnl;
    peak = Math.max(peak, equity);

    const drawdown = peak === 0 ? 0 : ((peak - equity) / peak) * 100;
    maxDrawdown = Math.max(maxDrawdown, drawdown);
  }

  const violationFlag = false;
  const qualifiesForRB =
    totalTrades >= MIN_TRADES &&
    winRate >= MIN_WIN_RATE &&
    totalPnl > MIN_TOTAL_PNL &&
    maxDrawdown <= MAX_QUALIFYING_DRAWDOWN &&
    !violationFlag;

  const slashCandidate = maxDrawdown > SLASH_DRAWDOWN_THRESHOLD || violationFlag;

  return {
    totalTrades,
    wins,
    losses,
    winRate,
    totalPnl,
    maxDrawdown,
    qualifiesForRB,
    slashCandidate,
    violationFlag,
    currentBalance: equity
  };
}
