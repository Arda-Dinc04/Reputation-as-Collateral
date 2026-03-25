"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { isAddress, zeroAddress } from "viem";

import { BondCard } from "@/components/bond-card";
import { useDemoMode } from "@/components/demo-provider";
import { QualificationCard } from "@/components/qualification-card";
import { TradingPanel } from "@/components/trading-panel";
import { contractAddresses } from "@/lib/config";
import { mapBondResult, tradingRBAbi } from "@/lib/contracts";
import { calculateWalletMetrics } from "@/lib/scoring";
import { getCurrentPrice, getMarketSeries, getMarketSignal, loadTrades, recordTrade } from "@/lib/trading-engine";
import type { TradeSide } from "@/lib/types";
import { formatCurrency, safeParseFloat } from "@/lib/utils";

export default function TradingPage() {
  const { address, isConnected } = useAccount();
  const { demoMode, demoWallet, demoBond } = useDemoMode();
  const [tradeAmount, setTradeAmount] = useState("25");
  const activeAddress = demoMode ? demoWallet : address;
  const activeConnected = demoMode || isConnected;
  const [trades, setTrades] = useState(() => loadTrades(activeAddress));

  useEffect(() => {
    setTrades(loadTrades(activeAddress));
  }, [activeAddress]);

  const safeWallet = ((activeAddress && isAddress(activeAddress) ? activeAddress : zeroAddress) as `0x${string}`);
  const safeContract = ((contractAddresses.tradingRB ?? zeroAddress) as `0x${string}`);
  const { data: bondData, isLoading: isBondLoading } = useReadContract({
    address: safeContract,
    abi: tradingRBAbi,
    functionName: "getBondByOwner",
    args: [safeWallet],
    query: {
      enabled: Boolean(!demoMode && contractAddresses.tradingRB && activeAddress),
      refetchInterval: 15000
    }
  });

  const orderedTrades = useMemo(() => [...trades].reverse(), [trades]);
  const metrics = useMemo(() => calculateWalletMetrics(orderedTrades), [orderedTrades]);
  const currentPrice = useMemo(() => getCurrentPrice(orderedTrades), [orderedTrades]);
  const marketSeries = useMemo(() => getMarketSeries(orderedTrades), [orderedTrades]);
  const signal = useMemo(() => getMarketSignal(orderedTrades), [orderedTrades]);
  const bond = useMemo(() => (demoMode ? demoBond : mapBondResult(bondData as never)), [bondData, demoBond, demoMode]);
  const parsedTradeAmount = safeParseFloat(tradeAmount, 0);

  function handleTrade(side: TradeSide) {
    if (!activeAddress || parsedTradeAmount <= 0) {
      return;
    }

    const next = recordTrade(activeAddress, side, parsedTradeAmount);
    setTrades(next.trades);
  }

  return (
    <div className="relative space-y-6">
      <div className="page-side-sprite page-side-sprite-right">
        <Image
          src="/assets/Trader.png"
          alt="Pixel trader"
          width={220}
          height={220}
          className="sprite-float h-auto w-[190px]"
          priority
        />
      </div>

      <section>
        <TradingPanel
          currentPrice={currentPrice}
          signal={signal}
          marketSeries={marketSeries}
          tradeAmount={tradeAmount}
          onTradeAmountChange={setTradeAmount}
          onSubmit={handleTrade}
          disabled={!activeConnected || parsedTradeAmount <= 0}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <BondCard bond={bond} metrics={metrics} loading={isBondLoading} title="Current RB" />
        <QualificationCard metrics={metrics} />
      </div>

      <section className="card-surface space-y-5">
        <div>
          <div className="eyebrow">Closed trades</div>
          <h2 className="font-display text-3xl text-ink">Trade history</h2>
        </div>
        {!activeConnected ? (
          <p className="text-sm leading-7 text-smoke">Connect a wallet or enable Demo Mode to start generating Trading Protocol history.</p>
        ) : trades.length === 0 ? (
          <p className="text-sm leading-7 text-smoke">No closed trades yet. Submit a long or short trade to begin building reputation.</p>
        ) : (
          <div className="pixel-subpanel overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-[0.18em] text-smoke">
                <tr>
                  <th className="px-4 py-3">Side</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Entry</th>
                  <th className="px-4 py-3">Exit</th>
                  <th className="px-4 py-3">Move</th>
                  <th className="px-4 py-3">PnL</th>
                  <th className="px-4 py-3">Closed</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.id} className="border-b border-ink/6 last:border-b-0">
                    <td className="px-4 py-4 font-semibold text-ink">{trade.side}</td>
                    <td className="px-4 py-4 text-smoke">{trade.size}</td>
                    <td className="px-4 py-4 text-smoke">${trade.entryPrice.toFixed(2)}</td>
                    <td className="px-4 py-4 text-smoke">${trade.exitPrice.toFixed(2)}</td>
                    <td className="px-4 py-4 text-smoke">{trade.movePct.toFixed(1)}%</td>
                    <td className={`px-4 py-4 font-semibold ${trade.pnl >= 0 ? "text-moss" : "text-ember"}`}>
                      {formatCurrency(trade.pnl)}
                    </td>
                    <td className="px-4 py-4 text-smoke">{new Date(trade.closedAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
