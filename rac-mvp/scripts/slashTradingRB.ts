import "dotenv/config";
import { ethers } from "hardhat";

async function main() {
  const tradingRBAddress = process.env.NEXT_PUBLIC_TRADING_RB_ADDRESS;
  const tokenId = process.env.TOKEN_ID;
  const reason = process.env.SLASH_REASON || "Manual admin slash";

  if (!tradingRBAddress || !tokenId) {
    throw new Error("Set NEXT_PUBLIC_TRADING_RB_ADDRESS and TOKEN_ID in your environment.");
  }

  const tradingRB = await ethers.getContractAt("TradingReputationBond", tradingRBAddress);
  const tx = await tradingRB.slashRB(BigInt(tokenId), reason);
  await tx.wait();

  console.log(`Slashed Trading RB token ${tokenId}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
