import type { Trade } from "@/lib/types";

const tradeStore = new Map<string, Trade[]>();

function normalize(walletAddress: string) {
  return walletAddress.toLowerCase();
}

export async function getTradesForWallet(walletAddress: string) {
  return tradeStore.get(normalize(walletAddress)) ?? [];
}

export async function saveTradesForWallet(walletAddress: string, trades: Trade[]) {
  tradeStore.set(normalize(walletAddress), trades);
  return trades;
}

export async function appendTradeForWallet(walletAddress: string, trade: Trade) {
  const existingTrades = await getTradesForWallet(walletAddress);
  const nextTrades = [trade, ...existingTrades];
  tradeStore.set(normalize(walletAddress), nextTrades);
  return nextTrades;
}

export async function clearWalletTrades(walletAddress: string) {
  tradeStore.delete(normalize(walletAddress));
}
