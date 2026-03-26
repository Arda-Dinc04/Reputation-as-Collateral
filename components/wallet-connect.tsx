"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";

import { useDemoMode } from "@/components/demo-provider";
import { activeChain, isWalletConnectConfigured } from "@/lib/config";
import { shortenAddress } from "@/lib/utils";

export function WalletConnect() {
  const { address, chain } = useAccount();
  const { demoMode, demoWallet, enableDemo, disableDemo, resetDemo } = useDemoMode();

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={demoMode ? disableDemo : enableDemo}
          className={`pixel-subpanel px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] transition ${
            demoMode ? "border-gold/70 bg-gold/20 text-ink" : "text-smoke hover:border-gold/60 hover:bg-gold/20 hover:text-ink"
          }`}
        >
          Demo
        </button>
        {demoMode ? (
          <button
            type="button"
            onClick={resetDemo}
            className="pixel-subpanel px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-smoke transition hover:border-gold/60 hover:bg-gold/20 hover:text-ink"
          >
            Reset
          </button>
        ) : null}
        <ConnectButton accountStatus="address" chainStatus="icon" showBalance={false} />
      </div>
      <div className="text-right text-xs text-smoke">
        {demoMode
          ? `Demo wallet ${shortenAddress(demoWallet)}`
          : address
            ? `${shortenAddress(address)} on ${chain?.name ?? activeChain.name}`
            : `Connect on ${activeChain.name}`}
      </div>
      {!isWalletConnectConfigured ? (
        <div className="max-w-56 text-right text-[11px] uppercase tracking-[0.18em] text-ember">
          WalletConnect project id missing. Injected wallets still work for local demos.
        </div>
      ) : null}
    </div>
  );
}
