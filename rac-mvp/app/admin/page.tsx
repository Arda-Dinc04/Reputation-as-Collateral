"use client";

import { useEffect, useMemo, useState } from "react";
import { waitForTransactionReceipt } from "@wagmi/core";
import { isAddress, zeroAddress } from "viem";
import { useAccount, useReadContract, useWriteContract } from "wagmi";

import { useDemoMode } from "@/components/demo-provider";
import { StatusBadge } from "@/components/status-badge";
import { TRADING_RB_DURATION_SECONDS } from "@/lib/constants";
import { contractAddresses, wagmiConfig } from "@/lib/config";
import { mapBondResult, tradingRBAbi } from "@/lib/contracts";
import { loadTrades } from "@/lib/trading-engine";
import type { Trade } from "@/lib/types";
import { formatCompactDateTime, shortenAddress } from "@/lib/utils";
import { evaluateWalletFromTrades } from "@/server/evaluate-wallet";

export default function AdminPage() {
  const { address } = useAccount();
  const { demoMode, demoWallet, demoBond, mintDemoBond, slashDemoBond } = useDemoMode();
  const { writeContractAsync, isPending } = useWriteContract();
  const [targetWallet, setTargetWallet] = useState("");
  const [slashReason, setSlashReason] = useState("Manual admin slash");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    if (demoMode) {
      setTargetWallet(demoWallet);
      return;
    }

    if (address && !targetWallet) {
      setTargetWallet(address);
    }
  }, [address, demoMode, demoWallet, targetWallet]);

  useEffect(() => {
    setTrades(loadTrades(targetWallet));
  }, [targetWallet]);

  const evaluation = useMemo(() => {
    if (!targetWallet) {
      return null;
    }

    return evaluateWalletFromTrades(targetWallet, [...trades].reverse());
  }, [targetWallet, trades]);

  const safeWallet = ((isAddress(targetWallet) ? targetWallet : zeroAddress) as `0x${string}`);
  const safeContract = ((contractAddresses.tradingRB ?? zeroAddress) as `0x${string}`);

  const { data, isLoading, refetch } = useReadContract({
    address: safeContract,
    abi: tradingRBAbi,
    functionName: "getBondByOwner",
    args: [safeWallet],
    query: {
      enabled: Boolean(!demoMode && contractAddresses.tradingRB && isAddress(targetWallet)),
      refetchInterval: 10000
    }
  });

  const bond = useMemo(() => (demoMode ? demoBond : mapBondResult(data as never)), [data, demoBond, demoMode]);

  async function handleMint() {
    if (!isAddress(targetWallet) || !evaluation?.qualifies) {
      return;
    }

    if (demoMode) {
      mintDemoBond(1);
      setActionMessage("Demo Trading RB minted successfully.");
      return;
    }

    if (!contractAddresses.tradingRB) {
      return;
    }

    try {
      setActionMessage("Submitting mint transaction...");
      const expiry = BigInt(Math.floor(Date.now() / 1000) + TRADING_RB_DURATION_SECONDS);
      const hash = await writeContractAsync({
        address: contractAddresses.tradingRB,
        abi: tradingRBAbi,
        functionName: "mintTradingRB",
        args: [targetWallet as `0x${string}`, 1, expiry]
      });

      await waitForTransactionReceipt(wagmiConfig, { hash });
      await refetch();
      setActionMessage("Trading RB minted successfully.");
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : "Mint failed.");
    }
  }

  async function handleSlash() {
    if (!bond?.tokenId) {
      return;
    }

    if (demoMode) {
      slashDemoBond(slashReason);
      setActionMessage("Demo Trading RB slashed successfully.");
      return;
    }

    if (!contractAddresses.tradingRB) {
      return;
    }

    try {
      setActionMessage("Submitting slash transaction...");
      const hash = await writeContractAsync({
        address: contractAddresses.tradingRB,
        abi: tradingRBAbi,
        functionName: "slashRB",
        args: [BigInt(bond.tokenId), slashReason]
      });

      await waitForTransactionReceipt(wagmiConfig, { hash });
      await refetch();
      setActionMessage("Trading RB slashed successfully.");
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : "Slash failed.");
    }
  }

  return (
    <div className="space-y-6">
      <section className="card-surface space-y-4">
        <div className="eyebrow">Issuer controls</div>
        <h1 className="font-display text-5xl text-ink">Admin evaluator</h1>
        <p className="max-w-3xl text-base leading-8 text-smoke">
          Evaluate a wallet from Trading Protocol history, mint a Trading Reputation Bond for a qualified account, or slash an existing
          bond. The connected wallet must be the contract owner for writes to succeed.
        </p>
      </section>

      <section className="card-surface grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-4">
          <label className="block text-sm font-semibold uppercase tracking-[0.18em] text-smoke">
            Target wallet
            <input
              type="text"
              value={targetWallet}
              onChange={(event) => setTargetWallet(event.target.value.trim())}
              placeholder="0x..."
              disabled={demoMode}
              className="mt-3 w-full border-2 border-ink bg-white/70 px-4 py-3 text-base text-ink outline-none transition focus:border-ink/40"
            />
          </label>
          <div className="pixel-subpanel p-4 text-sm leading-7 text-smoke">
            {demoMode ? (
              <>
                Demo operator: <span className="font-semibold text-ink">{shortenAddress(demoWallet)}</span>
              </>
            ) : (
              <>
                Connected admin wallet: <span className="font-semibold text-ink">{address ? shortenAddress(address) : "Not connected"}</span>
              </>
            )}
          </div>
        </div>
        <div className="pixel-panel border-2 border-ink bg-ink p-5 text-sand">
          <div className="text-xs uppercase tracking-[0.18em] text-sand/60">Actions</div>
          <div className="mt-4 grid gap-3">
            <button
              type="button"
              onClick={handleMint}
              disabled={!evaluation?.qualifies || !contractAddresses.tradingRB || isPending}
                className="border-2 border-black/20 bg-moss px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mint Trading RB
            </button>
            <label className="block text-sm font-semibold uppercase tracking-[0.18em] text-sand/70">
              Slash reason
              <input
                type="text"
                value={slashReason}
                onChange={(event) => setSlashReason(event.target.value)}
                className="mt-3 w-full border-2 border-white/15 bg-white/10 px-4 py-3 text-base text-sand outline-none transition focus:border-gold/60"
              />
            </label>
            <button
              type="button"
              onClick={handleSlash}
              disabled={!bond?.tokenId || !contractAddresses.tradingRB || isPending}
                className="border-2 border-black/20 bg-ember px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Slash Trading RB
            </button>
          </div>
          {actionMessage ? <p className="mt-4 text-sm leading-7 text-sand/75">{actionMessage}</p> : null}
        </div>
      </section>

      <section className="card-surface space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="eyebrow">Active holder</div>
            <h2 className="font-display text-3xl text-ink">Current bonded account</h2>
          </div>
          <StatusBadge label={bond?.valid ? "Active" : "Not Qualified"} />
        </div>

        {bond?.valid ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <HolderInfoCard label="Account" value={shortenAddress(bond.owner)} />
            <HolderInfoCard label="Tier" value={`Tier ${bond.tier}`} />
            <HolderInfoCard label="Issuer" value={shortenAddress(bond.issuer)} />
            <HolderInfoCard label="Expiry" value={formatCompactDateTime(bond.expiry)} />
          </div>
        ) : (
          <div className="pixel-subpanel px-4 py-4 text-sm leading-7 text-smoke">
            No active bond is attached to the current target wallet.
          </div>
        )}
      </section>

      {!contractAddresses.tradingRB ? (
        !demoMode ? (
        <section className="card-surface text-sm leading-7 text-smoke">
          No Trading RB contract address configured. Set `NEXT_PUBLIC_TRADING_RB_ADDRESS` after deployment to enable admin writes.
        </section>
        ) : null
      ) : null}
      {isLoading && !demoMode ? <section className="card-surface text-sm leading-7 text-smoke">Loading target bond state...</section> : null}
    </div>
  );
}

function HolderInfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="pixel-subpanel bg-[#fff6dc] px-4 py-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-smoke">{label}</div>
      <div className="mt-2 text-sm font-semibold text-ink">{value}</div>
    </div>
  );
}
