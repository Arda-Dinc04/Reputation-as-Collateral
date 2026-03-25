"use client";

import { useEffect, useMemo, useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { isAddress, zeroAddress } from "viem";

import { BondCard } from "@/components/bond-card";
import { useDemoMode } from "@/components/demo-provider";
import { QualificationCard } from "@/components/qualification-card";
import { contractAddresses } from "@/lib/config";
import { mapBondResult, tradingRBAbi } from "@/lib/contracts";
import { loadTrades } from "@/lib/trading-engine";
import type { Trade } from "@/lib/types";
import { calculateWalletMetrics } from "@/lib/scoring";

export default function ReputationPage() {
  const { address, isConnected } = useAccount();
  const { demoMode, demoWallet, demoBond } = useDemoMode();
  const activeAddress = demoMode ? demoWallet : address;
  const activeConnected = demoMode || isConnected;
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    setTrades(loadTrades(activeAddress));
  }, [activeAddress]);

  const safeWallet = ((activeAddress && isAddress(activeAddress) ? activeAddress : zeroAddress) as `0x${string}`);
  const safeContract = ((contractAddresses.tradingRB ?? zeroAddress) as `0x${string}`);
  const { data, isLoading } = useReadContract({
    address: safeContract,
    abi: tradingRBAbi,
    functionName: "getBondByOwner",
    args: [safeWallet],
    query: {
      enabled: Boolean(!demoMode && contractAddresses.tradingRB && activeAddress),
      refetchInterval: 15000
    }
  });

  const bond = useMemo(() => (demoMode ? demoBond : mapBondResult(data as never)), [data, demoBond, demoMode]);
  const metrics = useMemo(() => calculateWalletMetrics([...trades].reverse()), [trades]);

  return (
    <div className="space-y-6">
      <section className="card-surface space-y-4">
        <div className="eyebrow">Trading Protocol reputation layer</div>
        <h1 className="font-display text-5xl text-ink">Trading Reputation Bond</h1>
        <p className="max-w-3xl text-base leading-8 text-smoke">
          {demoMode
            ? "This page shows the demo Trading RB state. You can mint, slash, and replay the full reputation flow without connecting a wallet."
            : "This page shows the wallet’s onchain Trading RB state. The bond is valid only while it remains active and unexpired."}
        </p>
      </section>

      {!activeConnected ? (
        <section className="card-surface text-sm leading-7 text-smoke">Connect a wallet or enable Demo Mode to read Trading RB status.</section>
      ) : null}

      {!demoMode && !contractAddresses.tradingRB ? (
        <section className="card-surface text-sm leading-7 text-smoke">
          No Trading RB contract address configured. Set `NEXT_PUBLIC_TRADING_RB_ADDRESS` after deployment to enable onchain reads.
        </section>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <BondCard bond={bond} metrics={metrics} loading={isLoading} title="Current RB" />
        <QualificationCard metrics={metrics} />
      </div>
    </div>
  );
}
