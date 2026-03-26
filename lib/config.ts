import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { baseSepolia, sepolia } from "wagmi/chains";

const configuredChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 84532);

export const activeChain = configuredChainId === 11155111 ? sepolia : baseSepolia;

export const contractAddresses = {
  tradingRB: process.env.NEXT_PUBLIC_TRADING_RB_ADDRESS as `0x${string}` | undefined,
  lendingProtocol: process.env.NEXT_PUBLIC_LENDING_PROTOCOL_ADDRESS as `0x${string}` | undefined
};

export const wagmiConfig = getDefaultConfig({
  appName: "RAC MVP",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-walletconnect-project-id",
  chains: [activeChain],
  ssr: true
});

export const isContractsConfigured = Boolean(contractAddresses.tradingRB && contractAddresses.lendingProtocol);
export const isWalletConnectConfigured = Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID);
