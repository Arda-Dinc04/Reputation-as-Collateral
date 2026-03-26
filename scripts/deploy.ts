import { ethers } from "hardhat";

async function main() {
  const TradingRB = await ethers.getContractFactory("TradingReputationBond");
  const tradingRB = await TradingRB.deploy();
  await tradingRB.waitForDeployment();

  const Lending = await ethers.getContractFactory("MockLendingProtocol");
  const lending = await Lending.deploy(await tradingRB.getAddress());
  await lending.waitForDeployment();

  console.log("TradingReputationBond deployed to:", await tradingRB.getAddress());
  console.log("MockLendingProtocol deployed to:", await lending.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
