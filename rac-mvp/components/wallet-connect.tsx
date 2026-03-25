"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";

import { activeChain, isWalletConnectConfigured } from "@/lib/config";
import { shortenAddress } from "@/lib/utils";

export function WalletConnect() {
  const { address, chain } = useAccount();

  return (
    <div className="flex flex-col items-end gap-2">
      <ConnectButton accountStatus="address" chainStatus="icon" showBalance={false} />
      <div className="text-right text-xs text-smoke">
        {address ? `${shortenAddress(address)} on ${chain?.name ?? activeChain.name}` : `Connect on ${activeChain.name}`}
      </div>
      {!isWalletConnectConfigured ? (
        <div className="max-w-56 text-right text-[11px] uppercase tracking-[0.18em] text-ember">
          WalletConnect project id missing. Injected wallets still work for local demos.
        </div>
      ) : null}
    </div>
  );
}
