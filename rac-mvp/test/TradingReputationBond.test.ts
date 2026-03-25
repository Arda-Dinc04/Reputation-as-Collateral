import { expect } from "chai";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";

describe("TradingReputationBond", function () {
  async function deployFixture() {
    const [owner, user, other] = await ethers.getSigners();
    const TradingRB = await ethers.getContractFactory("TradingReputationBond");
    const tradingRB = await TradingRB.deploy();

    return { tradingRB, owner, user, other };
  }

  it("owner can mint", async function () {
    const { tradingRB, user } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await expect(tradingRB.mintTradingRB(user.address, 1, expiry)).to.emit(tradingRB, "TradingRBMinted");

    expect(await tradingRB.ownerOf(1)).to.equal(user.address);
  });

  it("non-owner cannot mint", async function () {
    const { tradingRB, user, other } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await expect(tradingRB.connect(other).mintTradingRB(user.address, 1, expiry)).to.be.revertedWith("Ownable: caller is not the owner");
  });

  it("minted bond is active", async function () {
    const { tradingRB, user } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 2, expiry);
    const bond = await tradingRB.getBondByOwner(user.address);

    expect(bond.status).to.equal(1);
    expect(bond.valid).to.equal(true);
  });

  it("valid bond returns true", async function () {
    const { tradingRB, user } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);

    expect(await tradingRB.hasValidTradingRB(user.address)).to.equal(true);
  });

  it("expired bond returns false", async function () {
    const { tradingRB, user } = await deployFixture();
    const expiry = (await time.latest()) + 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    await time.increase(61);

    expect(await tradingRB.hasValidTradingRB(user.address)).to.equal(false);
  });

  it("slashed bond returns false", async function () {
    const { tradingRB, user } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    await tradingRB.slashRB(1, "Exceeded drawdown threshold");

    expect(await tradingRB.hasValidTradingRB(user.address)).to.equal(false);
  });

  it("non-transferability works", async function () {
    const { tradingRB, user, other } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);

    await expect(tradingRB.connect(user).transferFrom(user.address, other.address, 1)).to.be.revertedWith(
      "TradingRB: soulbound"
    );
    await expect(tradingRB.connect(user).approve(other.address, 1)).to.be.revertedWith("TradingRB: soulbound");
  });

  it("owner cannot mint second active bond for same wallet if first is still valid", async function () {
    const { tradingRB, user } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);

    await expect(tradingRB.mintTradingRB(user.address, 2, expiry + 1)).to.be.revertedWith(
      "TradingRB: active bond exists"
    );
  });
});
