"use client";

import { useEffect, useMemo, useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { isAddress, zeroAddress } from "viem";

import { BondCard } from "@/components/bond-card";
import { QualificationCard } from "@/components/qualification-card";
import { TradingPanel } from "@/components/trading-panel";
import { contractAddresses } from "@/lib/config";
import { mapBondResult, tradingRBAbi } from "@/lib/contracts";
import { calculateWalletMetrics } from "@/lib/scoring";
import { getCurrentPrice, getMarketSignal, loadTrades, recordTrade } from "@/lib/trading-engine";
import type { TradeSide } from "@/lib/types";
import { formatCurrency, safeParseFloat } from "@/lib/utils";

export default function TradingPage() {
  const { address, isConnected } = useAccount();
  const [tradeAmount, setTradeAmount] = useState("25");
  const [trades, setTrades] = useState(() => loadTrades(address));

  useEffect(() => {
    setTrades(loadTrades(address));
  }, [address]);

  const safeWallet = ((address && isAddress(address) ? address : zeroAddress) as `0x${string}`);
  const safeContract = ((contractAddresses.tradingRB ?? zeroAddress) as `0x${string}`);
  const { data: bondData, isLoading: isBondLoading } = useReadContract({
    address: safeContract,
    abi: tradingRBAbi,
    functionName: "getBondByOwner",
    args: [safeWallet],
    query: {
      enabled: Boolean(contractAddresses.tradingRB && address),
      refetchInterval: 15000
    }
  });

  const orderedTrades = useMemo(() => [...trades].reverse(), [trades]);
  const metrics = useMemo(() => calculateWalletMetrics(orderedTrades), [orderedTrades]);
  const currentPrice = useMemo(() => getCurrentPrice(orderedTrades), [orderedTrades]);
  const signal = useMemo(() => getMarketSignal(orderedTrades), [orderedTrades]);
  const bond = useMemo(() => mapBondResult(bondData as never), [bondData]);
  const parsedTradeAmount = safeParseFloat(tradeAmount, 0);

  function handleTrade(side: TradeSide) {
    if (!address || parsedTradeAmount <= 0) {
      return;
    }

    const next = recordTrade(address, side, parsedTradeAmount);
    setTrades(next.trades);
  }

  return (
    <div className="space-y-6">
      <TradingPanel
        currentPrice={currentPrice}
        signal={signal}
        tradeAmount={tradeAmount}
        onTradeAmountChange={setTradeAmount}
        onSubmit={handleTrade}
        disabled={!isConnected || parsedTradeAmount <= 0}
      />

      <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <BondCard bond={bond} loading={isBondLoading} title="Current RB" />
        <QualificationCard metrics={metrics} />
      </div>

      <section className="card-surface space-y-5">
        <div>
          <div className="eyebrow">Closed trades</div>
          <h2 className="font-display text-3xl text-ink">Trade history</h2>
        </div>
        {!isConnected ? (
          <p className="text-sm leading-7 text-smoke">Connect a wallet to start generating Trading Protocol history.</p>
        ) : trades.length === 0 ? (
          <p className="text-sm leading-7 text-smoke">No closed trades yet. Submit a long or short trade to begin building reputation.</p>
        ) : (
          <div className="overflow-x-auto rounded-[28px] border border-ink/10 bg-white/60">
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
