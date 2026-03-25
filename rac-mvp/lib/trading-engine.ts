import { MOCK_STARTING_BALANCE, PRICE_MOVE_SEQUENCE } from "@/lib/constants";
import type { Trade, TradeSide } from "@/lib/types";

const STORAGE_PREFIX = "rac-mvp-trades";
const BASE_PRICE = 100;

function getStorageKey(walletAddress: string) {
  return `${STORAGE_PREFIX}:${walletAddress.toLowerCase()}`;
}

export function loadTrades(walletAddress?: string | null): Trade[] {
  if (!walletAddress || typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(getStorageKey(walletAddress));
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Trade[];
  } catch {
    return [];
  }
}

export function saveTrades(walletAddress: string, trades: Trade[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(getStorageKey(walletAddress), JSON.stringify(trades));
}

export function getPriceMoveByIndex(index: number) {
  return PRICE_MOVE_SEQUENCE[index % PRICE_MOVE_SEQUENCE.length];
}

export function getCurrentPrice(trades: Trade[]) {
  let price = BASE_PRICE;

  for (let index = 0; index < trades.length; index += 1) {
    price = Number((price * (1 + getPriceMoveByIndex(index) / 100)).toFixed(2));
  }

  return price;
}

export function getMarketSeries(trades: Trade[], points = 12) {
  const totalPoints = Math.max(points, trades.length + 1);
  const series = [BASE_PRICE];
  let price = BASE_PRICE;

  for (let index = 0; index < totalPoints - 1; index += 1) {
    price = Number((price * (1 + getPriceMoveByIndex(index) / 100)).toFixed(2));
    series.push(price);
  }

  return series.slice(-points);
}

export function getMarketSignal(trades: Trade[]) {
  return getPriceMoveByIndex(trades.length) >= 0 ? "Bullish tape" : "Bearish tape";
}

export function createMockTrade(options: {
  walletAddress: string;
  side: TradeSide;
  size: number;
  trades: Trade[];
}): Trade {
  const { walletAddress, side, size, trades } = options;
  const entryPrice = getCurrentPrice(trades);
  const movePct = getPriceMoveByIndex(trades.length);
  const exitPrice = Number((entryPrice * (1 + movePct / 100)).toFixed(2));
  const directionalReturn = side === "LONG" ? (exitPrice - entryPrice) / entryPrice : (entryPrice - exitPrice) / entryPrice;
  const pnl = Number((size * directionalReturn * 12).toFixed(2));
  const now = Date.now();

  return {
    id: `${walletAddress.toLowerCase()}-${now}-${trades.length}`,
    walletAddress,
    side,
    entryPrice,
    exitPrice,
    size,
    movePct,
    pnl,
    createdAt: now,
    closedAt: now,
    status: "CLOSED"
  };
}

export function recordTrade(walletAddress: string, side: TradeSide, size: number) {
  const existingTrades = loadTrades(walletAddress);
  const trade = createMockTrade({ walletAddress, side, size, trades: existingTrades.slice().reverse() });
  const nextTrades = [trade, ...existingTrades];
  saveTrades(walletAddress, nextTrades);

  return { trade, trades: nextTrades };
}

export function getMockBalance(trades: Trade[]) {
  const totalPnl = trades.reduce((sum, trade) => sum + trade.pnl, 0);
  return MOCK_STARTING_BALANCE + totalPnl;
}

export function clearTrades(walletAddress: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(getStorageKey(walletAddress));
}
