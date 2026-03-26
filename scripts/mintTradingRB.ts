import "dotenv/config";
import { ethers } from "hardhat";

async function main() {
  const tradingRBAddress = process.env.NEXT_PUBLIC_TRADING_RB_ADDRESS;
  const targetUser = process.env.TARGET_USER;
  const tier = Number(process.env.BOND_TIER || 1);
  const expiry = BigInt(process.env.BOND_EXPIRY || Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60);

  if (!tradingRBAddress || !targetUser) {
    throw new Error("Set NEXT_PUBLIC_TRADING_RB_ADDRESS and TARGET_USER in your environment.");
  }

  const tradingRB = await ethers.getContractAt("TradingReputationBond", tradingRBAddress);
  const tx = await tradingRB.mintTradingRB(targetUser, tier, expiry);
  await tx.wait();

  console.log(`Minted Trading RB for ${targetUser}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
