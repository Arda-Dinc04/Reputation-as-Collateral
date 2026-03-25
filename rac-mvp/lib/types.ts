export type TradeSide = "LONG" | "SHORT";
export type TradeStatus = "CLOSED";

export interface Trade {
  id: string;
  walletAddress: string;
  side: TradeSide;
  entryPrice: number;
  exitPrice: number;
  size: number;
  movePct: number;
  pnl: number;
  createdAt: number;
  closedAt: number;
  status: TradeStatus;
}

export interface WalletMetrics {
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnl: number;
  maxDrawdown: number;
  qualifiesForRB: boolean;
  slashCandidate: boolean;
  violationFlag: boolean;
  currentBalance: number;
}

export interface BondData {
  tokenId: number;
  owner: string;
  issuer: string;
  tier: number;
  status: "None" | "Active" | "Slashed";
  issuedAt: number;
  expiry: number;
  slashReason: string;
  valid: boolean;
  expired: boolean;
}

export interface BorrowTerms {
  borrowCap: number;
  feeBps: number;
  premium: boolean;
}

export interface BorrowPosition {
  borrowed: number;
  remainingCapacity: number;
  borrowCap: number;
  feeBps: number;
  premium: boolean;
}

export interface BorrowHistoryItem {
  id: string;
  type: "BORROW" | "REPAY";
  amount: number;
  resultingBorrowed: number;
  blockNumber: number;
  timestamp: number;
  transactionHash: string;
}

export interface WalletEvaluation {
  walletAddress: string;
  metrics: WalletMetrics;
  qualifies: boolean;
  slashCandidate: boolean;
}
