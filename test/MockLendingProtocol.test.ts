import { expect } from "chai";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";

describe("MockLendingProtocol", function () {
  async function deployFixture() {
    const [owner, user] = await ethers.getSigners();
    const TradingRB = await ethers.getContractFactory("TradingReputationBond");
    const tradingRB = await TradingRB.deploy();

    const Lending = await ethers.getContractFactory("MockLendingProtocol");
    const lending = await Lending.deploy(await tradingRB.getAddress());

    return { owner, user, tradingRB, lending };
  }

  it("user without bond gets default terms", async function () {
    const { user, lending } = await deployFixture();
    const [borrowCap, feeBps, premium] = await lending.getBorrowTerms(user.address);

    expect(borrowCap).to.equal(50n);
    expect(feeBps).to.equal(800n);
    expect(premium).to.equal(false);
  });

  it("user with valid bond gets premium terms", async function () {
    const { user, lending, tradingRB } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    const [borrowCap, feeBps, premium] = await lending.getBorrowTerms(user.address);

    expect(borrowCap).to.equal(80n);
    expect(feeBps).to.equal(500n);
    expect(premium).to.equal(true);
  });

  it("user with expired bond gets default terms", async function () {
    const { user, lending, tradingRB } = await deployFixture();
    const expiry = (await time.latest()) + 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    await time.increase(61);

    const [borrowCap, feeBps, premium] = await lending.getBorrowTerms(user.address);
    expect(borrowCap).to.equal(50n);
    expect(feeBps).to.equal(800n);
    expect(premium).to.equal(false);
  });

  it("user with slashed bond gets default terms", async function () {
    const { user, lending, tradingRB } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    await tradingRB.slashRB(1, "Manual admin slash");

    const [borrowCap, feeBps, premium] = await lending.getBorrowTerms(user.address);
    expect(borrowCap).to.equal(50n);
    expect(feeBps).to.equal(800n);
    expect(premium).to.equal(false);
  });

  it("user can borrow up to the default cap", async function () {
    const { user, lending } = await deployFixture();

    await expect(lending.connect(user).borrow(40)).to.emit(lending, "Borrowed");

    const [borrowed, remainingCapacity, borrowCap, feeBps, premium] = await lending.getBorrowPosition(user.address);
    expect(borrowed).to.equal(40n);
    expect(remainingCapacity).to.equal(10n);
    expect(borrowCap).to.equal(50n);
    expect(feeBps).to.equal(800n);
    expect(premium).to.equal(false);
  });

  it("user with valid bond can borrow up to the premium cap", async function () {
    const { user, lending, tradingRB } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 2, expiry);
    await lending.connect(user).borrow(75);

    const [borrowed, remainingCapacity, borrowCap, feeBps, premium] = await lending.getBorrowPosition(user.address);
    expect(borrowed).to.equal(75n);
    expect(remainingCapacity).to.equal(5n);
    expect(borrowCap).to.equal(80n);
    expect(feeBps).to.equal(500n);
    expect(premium).to.equal(true);
  });

  it("borrow above the available limit fails", async function () {
    const { user, lending } = await deployFixture();

    await expect(lending.connect(user).borrow(51)).to.be.revertedWith("Lending: amount exceeds limit");
  });

  it("existing borrowed amount stays recorded after slash, but new borrowing uses the reduced default limit", async function () {
    const { user, lending, tradingRB } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    await lending.connect(user).borrow(70);
    await tradingRB.slashRB(1, "Manual admin slash");

    const [borrowed, remainingCapacity, borrowCap, feeBps, premium] = await lending.getBorrowPosition(user.address);
    expect(borrowed).to.equal(70n);
    expect(remainingCapacity).to.equal(0n);
    expect(borrowCap).to.equal(50n);
    expect(feeBps).to.equal(800n);
    expect(premium).to.equal(false);
    expect(await lending.canBorrow(user.address, 1)).to.equal(false);
  });

  it("user can repay borrowed amount and restore future borrowing capacity", async function () {
    const { user, lending, tradingRB } = await deployFixture();
    const expiry = (await time.latest()) + 7 * 24 * 60 * 60;

    await tradingRB.mintTradingRB(user.address, 1, expiry);
    await lending.connect(user).borrow(60);
    await expect(lending.connect(user).repay(25)).to.emit(lending, "Repaid");

    const [borrowed, remainingCapacity, borrowCap, feeBps, premium] = await lending.getBorrowPosition(user.address);
    expect(borrowed).to.equal(35n);
    expect(remainingCapacity).to.equal(45n);
    expect(borrowCap).to.equal(80n);
    expect(feeBps).to.equal(500n);
    expect(premium).to.equal(true);
    expect(await lending.canBorrow(user.address, 45)).to.equal(true);
  });

  it("repay cannot exceed currently borrowed amount", async function () {
    const { user, lending } = await deployFixture();

    await lending.connect(user).borrow(10);
    await expect(lending.connect(user).repay(11)).to.be.revertedWith("Lending: repay exceeds borrowed");
  });
});
