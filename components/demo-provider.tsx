"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

import {
  DEFAULT_BORROW_CAP,
  DEFAULT_FEE_BPS,
  PREMIUM_BORROW_CAP,
  PREMIUM_FEE_BPS,
  PRICE_MOVE_SEQUENCE,
  TRADING_RB_DURATION_SECONDS
} from "@/lib/constants";
import { createMockTrade, saveTrades } from "@/lib/trading-engine";
import type { BondData, BorrowHistoryItem, BorrowPosition, BorrowTerms, Trade, TradeSide } from "@/lib/types";

const DEMO_MODE_KEY = "rac-mvp-demo-enabled";
const DEMO_STATE_KEY = "rac-mvp-demo-state-v1";

export const DEMO_WALLET_ADDRESS = "0xDc5DDA36D36dFD0eC64dacEca4847f2Ab3C0Ef2A" as const;
const DEMO_ISSUER_ADDRESS = "0xB0A7E9C0dF3fC8eA4f46D2A3c6A1E8e2f1B4C907" as const;

type DemoBondRecord = {
  tokenId: number;
  owner: `0x${string}`;
  issuer: `0x${string}`;
  tier: number;
  status: "Active" | "Slashed";
  issuedAt: number;
  expiry: number;
  slashReason: string;
};

type DemoState = {
  bond: DemoBondRecord | null;
  borrowed: number;
  history: BorrowHistoryItem[];
};

type DemoModeContextValue = {
  demoMode: boolean;
  demoWallet: `0x${string}`;
  demoBond: BondData | null;
  demoTerms: BorrowTerms;
  demoPosition: BorrowPosition;
  demoHistory: BorrowHistoryItem[];
  enableDemo: () => void;
  disableDemo: () => void;
  resetDemo: () => void;
  mintDemoBond: (tier?: number) => void;
  slashDemoBond: (reason: string) => void;
  borrowDemo: (amount: number) => boolean;
  repayDemo: (amount: number) => boolean;
};

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

const initialDemoState: DemoState = {
  bond: null,
  borrowed: 0,
  history: []
};

function loadStoredDemoState() {
  if (typeof window === "undefined") {
    return initialDemoState;
  }

  const raw = window.localStorage.getItem(DEMO_STATE_KEY);
  if (!raw) {
    return initialDemoState;
  }

  try {
    return JSON.parse(raw) as DemoState;
  } catch {
    return initialDemoState;
  }
}

function saveDemoState(state: DemoState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state));
}

function createSeedTrades() {
  const chronological: Trade[] = [];
  const sizes = [24, 18, 30, 20, 22, 18, 26, 16, 20, 28, 24, 18];
  const now = Date.now();

  for (let index = 0; index < PRICE_MOVE_SEQUENCE.length; index += 1) {
    const side: TradeSide = PRICE_MOVE_SEQUENCE[index] >= 0 ? "LONG" : "SHORT";
    const trade = createMockTrade({
      walletAddress: DEMO_WALLET_ADDRESS,
      side,
      size: sizes[index],
      trades: chronological
    });

    const timestamp = now - (PRICE_MOVE_SEQUENCE.length - index) * 60 * 60 * 1000;
    chronological.push({
      ...trade,
      createdAt: timestamp,
      closedAt: timestamp + 60_000
    });
  }

  return chronological;
}

function seedDemoScenario() {
  const chronologicalTrades = createSeedTrades();
  saveTrades(DEMO_WALLET_ADDRESS, [...chronologicalTrades].reverse());
  saveDemoState(initialDemoState);
}

function toBondData(record: DemoBondRecord | null): BondData | null {
  if (!record) {
    return null;
  }

  const expired = record.expiry * 1000 <= Date.now();
  const valid = record.status === "Active" && !expired;

  return {
    tokenId: record.tokenId,
    owner: record.owner,
    issuer: record.issuer,
    tier: record.tier,
    status: record.status,
    issuedAt: record.issuedAt,
    expiry: record.expiry,
    slashReason: record.slashReason,
    valid,
    expired
  };
}

function buildBorrowTerms(bond: BondData | null): BorrowTerms {
  const premium = Boolean(bond?.valid);

  return {
    borrowCap: premium ? PREMIUM_BORROW_CAP : DEFAULT_BORROW_CAP,
    feeBps: premium ? PREMIUM_FEE_BPS : DEFAULT_FEE_BPS,
    premium
  };
}

function buildBorrowPosition(bond: BondData | null, borrowed: number): BorrowPosition {
  const terms = buildBorrowTerms(bond);

  return {
    borrowed,
    remainingCapacity: Math.max(terms.borrowCap - borrowed, 0),
    borrowCap: terms.borrowCap,
    feeBps: terms.feeBps,
    premium: terms.premium
  };
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [demoMode, setDemoMode] = useState(false);
  const [demoState, setDemoState] = useState<DemoState>(initialDemoState);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const enabled = window.localStorage.getItem(DEMO_MODE_KEY) === "true";
    setDemoMode(enabled);

    const existingState = loadStoredDemoState();
    setDemoState(existingState);

    if (enabled) {
      const hasTrades = window.localStorage.getItem(`rac-mvp-trades:${DEMO_WALLET_ADDRESS.toLowerCase()}`);
      const hasDemoState = window.localStorage.getItem(DEMO_STATE_KEY);
      if (!hasTrades || !hasDemoState) {
        seedDemoScenario();
      }
      setDemoState(loadStoredDemoState());
    }
  }, []);

  function persist(nextState: DemoState) {
    setDemoState(nextState);
    saveDemoState(nextState);
  }

  function enableDemo() {
    if (typeof window === "undefined") {
      return;
    }

    const hasTrades = window.localStorage.getItem(`rac-mvp-trades:${DEMO_WALLET_ADDRESS.toLowerCase()}`);
    const hasDemoState = window.localStorage.getItem(DEMO_STATE_KEY);
    if (!hasTrades || !hasDemoState) {
      seedDemoScenario();
    }
    window.localStorage.setItem(DEMO_MODE_KEY, "true");
    setDemoMode(true);
    setDemoState(loadStoredDemoState());
  }

  function disableDemo() {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(DEMO_MODE_KEY, "false");
    setDemoMode(false);
  }

  function resetDemo() {
    seedDemoScenario();
    setDemoState(loadStoredDemoState());
  }

  function mintDemoBond(tier = 1) {
    const now = Math.floor(Date.now() / 1000);
    persist({
      ...demoState,
      bond: {
        tokenId: 1,
        owner: DEMO_WALLET_ADDRESS,
        issuer: DEMO_ISSUER_ADDRESS,
        tier,
        status: "Active",
        issuedAt: now,
        expiry: now + TRADING_RB_DURATION_SECONDS,
        slashReason: ""
      }
    });
  }

  function slashDemoBond(reason: string) {
    if (!demoState.bond) {
      return;
    }

    persist({
      ...demoState,
      bond: {
        ...demoState.bond,
        status: "Slashed",
        slashReason: reason
      }
    });
  }

  function borrowDemo(amount: number) {
    const bond = toBondData(demoState.bond);
    const position = buildBorrowPosition(bond, demoState.borrowed);
    if (amount <= 0 || amount > position.remainingCapacity) {
      return false;
    }

    const nextBorrowed = demoState.borrowed + amount;
    const nextHistoryItem: BorrowHistoryItem = {
      id: `demo-borrow-${Date.now()}`,
      type: "BORROW",
      amount,
      resultingBorrowed: nextBorrowed,
      blockNumber: demoState.history.length + 1,
      timestamp: Math.floor(Date.now() / 1000),
      transactionHash: `0xdemo${Date.now().toString(16).padEnd(60, "0")}`
    };

    persist({
      ...demoState,
      borrowed: nextBorrowed,
      history: [nextHistoryItem, ...demoState.history]
    });

    return true;
  }

  function repayDemo(amount: number) {
    if (amount <= 0 || amount > demoState.borrowed) {
      return false;
    }

    const nextBorrowed = demoState.borrowed - amount;
    const nextHistoryItem: BorrowHistoryItem = {
      id: `demo-repay-${Date.now()}`,
      type: "REPAY",
      amount,
      resultingBorrowed: nextBorrowed,
      blockNumber: demoState.history.length + 1,
      timestamp: Math.floor(Date.now() / 1000),
      transactionHash: `0xdemo${Date.now().toString(16).padEnd(60, "1")}`
    };

    persist({
      ...demoState,
      borrowed: nextBorrowed,
      history: [nextHistoryItem, ...demoState.history]
    });

    return true;
  }

  const demoBond = useMemo(() => toBondData(demoState.bond), [demoState.bond]);
  const demoTerms = useMemo(() => buildBorrowTerms(demoBond), [demoBond]);
  const demoPosition = useMemo(() => buildBorrowPosition(demoBond, demoState.borrowed), [demoBond, demoState.borrowed]);

  const value: DemoModeContextValue = {
    demoMode,
    demoWallet: DEMO_WALLET_ADDRESS,
    demoBond,
    demoTerms,
    demoPosition,
    demoHistory: demoState.history,
    enableDemo,
    disableDemo,
    resetDemo,
    mintDemoBond,
    slashDemoBond,
    borrowDemo,
    repayDemo
  };

  return <DemoModeContext.Provider value={value}>{children}</DemoModeContext.Provider>;
}

export function useDemoMode() {
  const context = useContext(DemoModeContext);

  if (!context) {
    throw new Error("useDemoMode must be used within DemoProvider");
  }

  return context;
}
