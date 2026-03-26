"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { waitForTransactionReceipt } from "@wagmi/core";
import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { isAddress, zeroAddress } from "viem";

import { useDemoMode } from "@/components/demo-provider";
import { LendingTermsCard } from "@/components/lending-terms-card";
import { DEFAULT_BORROW_CAP, DEFAULT_FEE_BPS, MOCK_STARTING_BALANCE } from "@/lib/constants";
import { contractAddresses, wagmiConfig } from "@/lib/config";
import { borrowedEventAbiItem, lendingProtocolAbi, mapBorrowPosition, mapBorrowTerms, repaidEventAbiItem } from "@/lib/contracts";
import { calculateWalletMetrics } from "@/lib/scoring";
import { loadTrades } from "@/lib/trading-engine";
import { BorrowHistoryItem, BorrowPosition, BorrowTerms, Trade } from "@/lib/types";
import { formatCurrency, shortenAddress, safeParseFloat } from "@/lib/utils";

const defaultTerms: BorrowTerms = {
  borrowCap: DEFAULT_BORROW_CAP,
  feeBps: DEFAULT_FEE_BPS,
  premium: false
};

const defaultPosition: BorrowPosition = {
  borrowed: 0,
  remainingCapacity: DEFAULT_BORROW_CAP,
  borrowCap: DEFAULT_BORROW_CAP,
  feeBps: DEFAULT_FEE_BPS,
  premium: false
};

export default function LendingPage() {
  const { address, isConnected } = useAccount();
  const { demoMode, demoWallet, demoTerms, demoPosition, demoHistory, borrowDemo, repayDemo } = useDemoMode();
  const publicClient = usePublicClient();
  const { writeContractAsync, isPending } = useWriteContract();
  const [borrowAmount, setBorrowAmount] = useState("40");
  const [repayAmount, setRepayAmount] = useState("10");
  const [actionMessage, setActionMessage] = useState("");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [history, setHistory] = useState<BorrowHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [displayPosition, setDisplayPosition] = useState<BorrowPosition>(defaultPosition);
  const activeAddress = demoMode ? demoWallet : address;
  const activeConnected = demoMode || isConnected;

  const safeWallet = ((activeAddress && isAddress(activeAddress) ? activeAddress : zeroAddress) as `0x${string}`);
  const safeContract = ((contractAddresses.lendingProtocol ?? zeroAddress) as `0x${string}`);

  useEffect(() => {
    setTrades(loadTrades(activeAddress));
  }, [activeAddress]);

  const { data, refetch: refetchTerms } = useReadContract({
    address: safeContract,
    abi: lendingProtocolAbi,
    functionName: "getBorrowTerms",
    args: [safeWallet],
    query: {
      enabled: Boolean(!demoMode && contractAddresses.lendingProtocol && activeAddress),
      refetchInterval: 15000
    }
  });

  const { data: positionData, refetch: refetchPosition } = useReadContract({
    address: safeContract,
    abi: lendingProtocolAbi,
    functionName: "getBorrowPosition",
    args: [safeWallet],
    query: {
      enabled: Boolean(!demoMode && contractAddresses.lendingProtocol && activeAddress),
      refetchInterval: 15000
    }
  });

  const terms = useMemo(() => (demoMode ? demoTerms : mapBorrowTerms(data as never) ?? defaultTerms), [data, demoMode, demoTerms]);
  const position = useMemo(
    () => (demoMode ? demoPosition : mapBorrowPosition(positionData as never) ?? defaultPosition),
    [positionData, demoMode, demoPosition]
  );
  useEffect(() => {
    setDisplayPosition(position);
  }, [position]);

  const metrics = useMemo(() => calculateWalletMetrics([...trades].reverse()), [trades]);
  const walletBalance = metrics.currentBalance + displayPosition.borrowed;
  const requestedAmount = Math.floor(safeParseFloat(borrowAmount, 0));
  const repayRequestedAmount = Math.floor(safeParseFloat(repayAmount, 0));
  const eligible = requestedAmount > 0 && requestedAmount <= displayPosition.remainingCapacity;
  const canRepay = repayRequestedAmount > 0 && repayRequestedAmount <= displayPosition.borrowed;

  useEffect(() => {
    if (demoMode) {
      setHistory(demoHistory);
      setHistoryError("");
      setHistoryLoading(false);
      return;
    }

    async function fetchHistory() {
      if (!publicClient || !contractAddresses.lendingProtocol || !activeAddress) {
        setHistory([]);
        setHistoryError("");
        return;
      }

      setHistoryLoading(true);
      setHistoryError("");

      try {
        const latestBlock = await publicClient.getBlockNumber();
        const [borrowLogs, repayLogs] = await Promise.all([
          getLogsInChunks({
            publicClient,
            address: contractAddresses.lendingProtocol,
            event: borrowedEventAbiItem,
            user: safeWallet,
            latestBlock
          }),
          getLogsInChunks({
            publicClient,
            address: contractAddresses.lendingProtocol,
            event: repaidEventAbiItem,
            user: safeWallet,
            latestBlock
          })
        ]);

        const uniqueBlockNumbers = [...new Set([...borrowLogs, ...repayLogs].map((log) => Number(log.blockNumber)))];
        const blockEntries = await Promise.all(
          uniqueBlockNumbers.map(async (blockNumber) => [blockNumber, await publicClient.getBlock({ blockNumber: BigInt(blockNumber) })] as const)
        );
        const blockMap = new Map(blockEntries.map(([blockNumber, block]) => [blockNumber, Number(block.timestamp)]));

        const nextHistory: BorrowHistoryItem[] = [
          ...borrowLogs.map((log) => {
            const args = log.args as { amount?: bigint; totalBorrowed?: bigint };

            return {
              id: `${log.transactionHash}-${log.logIndex}-borrow`,
              type: "BORROW" as const,
              amount: Number(args.amount ?? 0n),
              resultingBorrowed: Number(args.totalBorrowed ?? 0n),
              blockNumber: Number(log.blockNumber),
              timestamp: blockMap.get(Number(log.blockNumber)) ?? 0,
              transactionHash: log.transactionHash
            };
          }),
          ...repayLogs.map((log) => {
            const args = log.args as { amount?: bigint; remainingBorrowed?: bigint };

            return {
              id: `${log.transactionHash}-${log.logIndex}-repay`,
              type: "REPAY" as const,
              amount: Number(args.amount ?? 0n),
              resultingBorrowed: Number(args.remainingBorrowed ?? 0n),
              blockNumber: Number(log.blockNumber),
              timestamp: blockMap.get(Number(log.blockNumber)) ?? 0,
              transactionHash: log.transactionHash
            };
          })
        ].sort((left, right) => right.blockNumber - left.blockNumber);

        setHistory(nextHistory);
      } catch (error) {
        console.error("Failed to load borrowing history", error);
        setHistory([]);
        setHistoryError("Borrowing history could not be loaded from the RPC. Current borrowing state is still available.");
      } finally {
        setHistoryLoading(false);
      }
    }

    void fetchHistory();
  }, [activeAddress, demoHistory, demoMode, publicClient, safeWallet, displayPosition.borrowed]);

  async function handleBorrow() {
    if (!activeAddress || requestedAmount <= 0) {
      return;
    }

    if (demoMode) {
      const succeeded = borrowDemo(requestedAmount);
      setActionMessage(succeeded ? `Borrowed ${requestedAmount} successfully in Demo Mode.` : "Borrow amount exceeds the current demo cap.");
      return;
    }

    if (!contractAddresses.lendingProtocol) {
      return;
    }

    try {
      setActionMessage("Submitting borrow transaction...");
      const hash = await writeContractAsync({
        address: contractAddresses.lendingProtocol,
        abi: lendingProtocolAbi,
        functionName: "borrow",
        args: [BigInt(requestedAmount)]
      });

      await waitForTransactionReceipt(wagmiConfig, { hash });
      setDisplayPosition((current) => ({
        ...current,
        borrowed: current.borrowed + requestedAmount,
        remainingCapacity: Math.max(current.remainingCapacity - requestedAmount, 0)
      }));
      await Promise.all([refetchTerms(), refetchPosition()]);
      setActionMessage(`Borrowed ${requestedAmount} successfully.`);
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : "Borrow failed.");
    }
  }

  async function handleRepay() {
    if (!activeAddress || repayRequestedAmount <= 0) {
      return;
    }

    if (demoMode) {
      const succeeded = repayDemo(repayRequestedAmount);
      setActionMessage(succeeded ? `Repaid ${repayRequestedAmount} successfully in Demo Mode.` : "Repay amount exceeds current demo debt.");
      return;
    }

    if (!contractAddresses.lendingProtocol) {
      return;
    }

    try {
      setActionMessage("Submitting repayment transaction...");
      const hash = await writeContractAsync({
        address: contractAddresses.lendingProtocol,
        abi: lendingProtocolAbi,
        functionName: "repay",
        args: [BigInt(repayRequestedAmount)]
      });

      await waitForTransactionReceipt(wagmiConfig, { hash });
      setDisplayPosition((current) => ({
        ...current,
        borrowed: Math.max(current.borrowed - repayRequestedAmount, 0),
        remainingCapacity: Math.min(current.remainingCapacity + repayRequestedAmount, current.borrowCap)
      }));
      await Promise.all([refetchTerms(), refetchPosition()]);
      setActionMessage(`Repaid ${repayRequestedAmount} successfully.`);
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : "Repay failed.");
    }
  }

  return (
    <div className="relative space-y-6">
      <div className="page-side-sprite left-[-170px] top-10 hidden xl:flex">
        <Image src="/assets/bank.png" alt="Pixel bank" width={200} height={200} className="sprite-float h-auto w-[180px]" priority />
      </div>
      <div className="page-side-sprite page-side-sprite-right">
        <Image
          src="/assets/banker.png"
          alt="Pixel banker"
          width={200}
          height={200}
          className="sprite-float-delayed h-auto w-[180px]"
          priority
        />
      </div>

      <section className="card-surface space-y-4">
        <div className="eyebrow">Borrowing Protocol (Bank)</div>
        <h1 className="font-display text-5xl text-ink">Borrowing dashboard</h1>
        <p className="max-w-3xl text-base leading-8 text-smoke">
          The Borrowing Protocol reads the Trading RB. Valid bond holders receive a higher borrow cap and a lower fee rate, and can borrow
          against that live limit directly from this page. Slashing or expiry removes those perks for new borrowing.
        </p>
      </section>

      <section className="card-surface grid gap-4 md:grid-cols-4">
        <InfoCard label="Wallet" value={activeConnected && activeAddress ? shortenAddress(activeAddress) : "Connect a wallet"} />
        <InfoCard label="Shared wallet balance" value={formatCurrency(activeConnected ? walletBalance : MOCK_STARTING_BALANCE)} />
        <InfoCard label="Trading PnL" value={formatCurrency(metrics.totalPnl)} />
        <InfoCard label="Outstanding debt" value={formatCurrency(displayPosition.borrowed)} />
      </section>

      {!activeConnected ? (
        <section className="card-surface text-sm leading-7 text-smoke">
          Connect a wallet or enable Demo Mode to read borrowing terms and submit a borrow transaction for that address.
        </section>
      ) : null}

      {!demoMode && !contractAddresses.lendingProtocol ? (
        <section className="card-surface text-sm leading-7 text-smoke">
          No lending contract address configured. Set `NEXT_PUBLIC_LENDING_PROTOCOL_ADDRESS` after deployment to enable live term reads.
        </section>
      ) : null}

      <LendingTermsCard
        terms={terms}
        position={displayPosition}
        borrowAmount={borrowAmount}
        repayAmount={repayAmount}
        onBorrowAmountChange={setBorrowAmount}
        onRepayAmountChange={setRepayAmount}
        eligible={eligible}
        canRepay={canRepay}
        onBorrow={handleBorrow}
        onRepay={handleRepay}
        isBorrowing={demoMode ? false : isPending}
        isRepaying={demoMode ? false : isPending}
        actionMessage={actionMessage}
        demoMode={demoMode}
      />

      <section className="card-surface space-y-5">
        <div>
          <div className="eyebrow">Borrowing history</div>
          <h2 className="font-display text-3xl text-ink">{demoMode ? "Demo borrow and repayment activity" : "Onchain borrow and repayment activity"}</h2>
        </div>
        {historyError ? <p className="text-sm leading-7 text-ember">{historyError}</p> : null}
        {historyLoading ? (
          <p className="text-sm leading-7 text-smoke">Loading history...</p>
        ) : history.length === 0 ? (
          <p className="text-sm leading-7 text-smoke">No borrow or repayment activity yet for this wallet.</p>
        ) : (
          <div className="pixel-subpanel overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-[0.18em] text-smoke">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Outstanding after</th>
                  <th className="px-4 py-3">Block</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Tx</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b border-ink/6 last:border-b-0">
                    <td className={`px-4 py-4 font-semibold ${item.type === "BORROW" ? "text-ember" : "text-moss"}`}>{item.type}</td>
                    <td className="px-4 py-4 text-smoke">{formatCurrency(item.amount)}</td>
                    <td className="px-4 py-4 text-smoke">{formatCurrency(item.resultingBorrowed)}</td>
                    <td className="px-4 py-4 text-smoke">{item.blockNumber}</td>
                    <td className="px-4 py-4 text-smoke">{item.timestamp ? new Date(item.timestamp * 1000).toLocaleString() : "-"}</td>
                    <td className="px-4 py-4 text-smoke">{shortenAddress(item.transactionHash)}</td>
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

const LOG_CHUNK_SIZE = 9_500n;

async function getLogsInChunks({
  publicClient,
  address,
  event,
  user,
  latestBlock
}: {
  publicClient: NonNullable<ReturnType<typeof usePublicClient>>;
  address: `0x${string}`;
  event: typeof borrowedEventAbiItem | typeof repaidEventAbiItem;
  user: `0x${string}`;
  latestBlock: bigint;
}) {
  const logs = [];

  for (let fromBlock = 0n; fromBlock <= latestBlock; fromBlock += LOG_CHUNK_SIZE + 1n) {
    const toBlock = fromBlock + LOG_CHUNK_SIZE > latestBlock ? latestBlock : fromBlock + LOG_CHUNK_SIZE;
    const chunkLogs = await publicClient.getLogs({
      address,
      event,
      args: { user },
      fromBlock,
      toBlock
    });

    logs.push(...chunkLogs);
  }

  return logs;
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="pixel-subpanel p-5">
      <div className="text-xs uppercase tracking-[0.18em] text-smoke">{label}</div>
      <div className="mt-2 font-display text-3xl text-ink">{value}</div>
    </div>
  );
}
