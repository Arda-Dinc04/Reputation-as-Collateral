import { calculateWalletMetrics } from "@/lib/scoring";
import type { Trade, WalletEvaluation } from "@/lib/types";
import { getTradesForWallet } from "@/server/mock-data";

export function evaluateWalletFromTrades(walletAddress: string, trades: Trade[]): WalletEvaluation {
  const metrics = calculateWalletMetrics(trades);

  return {
    walletAddress,
    metrics,
    qualifies: metrics.qualifiesForRB,
    slashCandidate: metrics.slashCandidate
  };
}

export async function evaluateWallet(walletAddress: string) {
  const trades = await getTradesForWallet(walletAddress);
  return evaluateWalletFromTrades(walletAddress, trades);
}
