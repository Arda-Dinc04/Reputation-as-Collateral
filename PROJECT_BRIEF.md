# Codex Build Plan Prompt

You are building an MVP for a blockchain class project called **Reputation-as-Collateral (RAC) MVP**.

Your goal is to build a **simple, demoable, cross-protocol reputation system** on testnet.

The project must stay narrow and practical. Do not overengineer. Do not add unnecessary abstractions. Do not try to solve all of DeFi reputation. Build a working MVP first.

## Core Product Idea

We are building a system where:

1. A user connects a wallet.
2. The user performs simulated trading activity on **Protocol A**.
3. If the user meets predefined trading criteria, **Protocol A** issues a **non-transferable Trading Reputation Bond (Trading RB)** to that wallet.
4. A separate **Protocol B** reads that Trading RB.
5. If the Trading RB is active and valid, Protocol B grants better borrowing terms such as:

   * lower borrowing fee
   * higher borrow cap
6. If the user violates a risk rule, the Trading RB can be **slashed**.
7. If the bond expires, the borrowing perks disappear.

This is a **cross-protocol reputation demo**, not just a single-app loyalty program.

## Important Product Constraints

This is an MVP for a class project with limited time.

We must keep it simple.

### Must-have properties

The Trading Reputation Bond must be:

* non-transferable
* time-bounded / expiring
* slashable
* domain-specific
* usable by another protocol

### Do not build

Do not add:

* ZK proofs
* real undercollateralized lending
* real matching engine
* complex oracle architecture
* multiple issuers
* multi-chain support
* DAO governance module
* AI-agent permissions
* tokenomics
* production-grade security complexity
* complicated role systems unless necessary

This is a demo MVP, not a startup production system.

---

# High-Level Architecture

Build **three core modules**:

## 1. Protocol A: Mock Trading Protocol

A simple simulated trading interface where users can:

* connect wallet
* see mock balance
* place simulated long/short trades
* close trades
* accumulate trading history
* track simple metrics like:

  * number of trades
  * win rate
  * PnL
  * max drawdown
  * whether they qualify for Trading RB

This can be mostly offchain.

## 2. RB Layer: Reputation Bond Contract

A smart contract that represents the Trading Reputation Bond.

It must:

* mint a Trading RB to a wallet
* prevent transfer
* store status and expiry
* allow slashing
* be readable by external protocols

## 3. Protocol B: Mock Lending Protocol

A separate consumer module that:

* checks whether a user has a valid Trading RB
* adjusts borrowing terms based on that reputation

This can be a simple smart contract plus frontend.

---

# Recommended Tech Stack

Use this stack unless there is a strong reason not to:

## Frontend

* Next.js
* TypeScript
* Tailwind CSS
* wagmi
* viem
* RainbowKit or another clean wallet-connect solution

## Smart Contracts

* Solidity
* Hardhat
* OpenZeppelin

## Backend / Data / Offchain State

* Supabase for storage
  or, if simpler for initial MVP, use a local database abstraction that can later be swapped to Supabase

## Chain

* Base Sepolia preferred
* Ethereum Sepolia acceptable

## Testing

* Hardhat tests for contracts
* basic app logic tests where useful

Keep dependencies clean and minimal.

---

# Product Behavior

## End-to-End User Flow

### Step 1: Connect Wallet

The user connects a wallet through the frontend.

### Step 2: Use Mock Trading Protocol

The user visits the trading dashboard and performs simulated trades.

Keep the trade engine very simple:

* user chooses long or short
* user selects size
* trade is executed against mock price data or simple deterministic/simulated market movement
* profit/loss is recorded
* trade history is saved

### Step 3: Check Qualification for Trading RB

The app calculates whether the user qualifies for a Trading RB.

Use an MVP qualification rule such as:

* at least 10 completed trades
* win rate >= 60%
* positive overall PnL
* max drawdown <= 15%
* no flagged violation

These thresholds should be configurable in code.

### Step 4: Mint Trading RB

If the user qualifies, an authorized issuer action can mint a Trading RB onchain.

For MVP, this can be:

* a backend/admin-triggered action
* a protected admin button
* or a server-side evaluation endpoint followed by contract write

Do not try to make qualification fully trustless in v1.

### Step 5: Use Lending Protocol

The user visits the lending dashboard.

The lending protocol checks whether the wallet has a valid Trading RB.

If valid:

* borrow cap is increased
* borrow fee is reduced

If not valid:

* user gets default borrowing terms

### Step 6: Slash Event

If a risk violation occurs in the trading protocol, the Trading RB may be slashed.

For MVP, a slash can:

* deactivate the bond
* downgrade tier
* or reduce score

Simplest choice: mark the bond inactive or slashed.

### Step 7: Expiry

If the current time passes the expiry timestamp, the bond should no longer grant benefits.

---

# Smart Contract Requirements

## Contract 1: TradingReputationBond.sol

This is the main reputation contract.

### Requirements

* use an ERC-721 style base if helpful, but make it non-transferable
* each wallet should have at most one active Trading RB for MVP
* store core fields onchain
* expose read functions for consumer protocols

### Suggested fields

For each RB record store:

* tokenId
* owner
* issuer
* domain or bond type
* tier or score
* status
* issuedAt
* expiry
* slashReason or slash flag if useful

### Suggested enums

Use something like:

* `BondStatus = None, Active, Slashed, Expired`

### Required functions

* `mintTradingRB(address user, uint8 tier, uint256 expiry)`
* `slashRB(uint256 tokenId, string calldata reason)` or equivalent simpler slash function
* `hasValidTradingRB(address user) returns (bool)`
* `getTradingRB(address user)` or `getBond(uint256 tokenId)`
* `isExpired(uint256 tokenId)`

### Non-transferability

The RB must not be transferable.
Disable or revert on:

* transferFrom
* safeTransferFrom
* approval-related behavior if needed

### Access control

There should be an issuer/admin role that can:

* mint
* slash

Keep role logic simple. Use Ownable or a minimal issuer-role pattern.

---

## Contract 2: MockLendingProtocol.sol

This contract consumes the Trading RB.

### Requirements

* read from TradingReputationBond contract
* determine borrow terms based on valid bond presence
* expose a function to get current borrow terms

### Suggested behavior

If user has no valid Trading RB:

* borrow cap = 50 units
* fee rate = 8%

If user has valid Trading RB:

* borrow cap = 80 units
* fee rate = 5%

These values should be easy to change.

### Required functions

* `getBorrowTerms(address user)`
* optional `borrow(uint256 amount)` if useful for demo
* optional `canBorrow(address user, uint256 amount)`

Keep lending logic simple and mock-oriented.

This is not a real lending protocol.

---

# Offchain / Backend Requirements

## Mock Trading Engine

This should likely live offchain for speed.

### It should support

* create trade
* close trade
* compute PnL
* track total trades
* compute win rate
* compute max drawdown
* flag violations
* determine qualification

### Suggested data model for trades

Each trade should include:

* id
* wallet address
* side (long/short)
* entry price
* exit price
* size
* pnl
* timestamp
* status
* maybe equity snapshot for drawdown calculations

### Suggested qualification result

For each wallet, compute:

* total trades
* wins
* losses
* win rate
* total PnL
* max drawdown
* qualifiesForRB boolean
* violation flag

### Violation rules

Keep simple.
Examples:

* max drawdown > 30%
* forced liquidation event
* admin-marked violation

---

# Frontend Requirements

Build a clean, minimal UI.

## Required pages

### 1. Landing Page

Explain:

* what RAC is
* that users earn Trading Reputation Bonds through simulated trading
* that another protocol can consume the bond for better borrowing terms

Include buttons to:

* connect wallet
* go to trading dashboard
* go to lending dashboard

### 2. Trading Dashboard

Show:

* wallet address
* mock trading balance
* price display
* buttons for long / short
* trade amount input
* open trades
* closed trades
* metrics summary
* progress toward qualification
* current qualification status

Add a visible panel:

* total trades
* win rate
* pnl
* max drawdown
* qualifies for Trading RB or not

### 3. Reputation Dashboard

Show:

* whether wallet has Trading RB
* bond tier
* status
* issuer
* issued time
* expiry time
* whether it is currently valid
* slash state if slashed

### 4. Lending Dashboard

Show:

* whether user has default or premium borrowing access
* current borrow cap
* current fee rate
* explanation that these terms depend on Trading RB status

### 5. Admin / Evaluator Page

This can be hidden or simple.
It should allow:

* evaluate a wallet for qualification
* mint Trading RB
* slash Trading RB

This is helpful for demos and testing.

---

# Repository Structure

Create a clean repo with this approximate structure:

```text
rac-mvp/
  contracts/
    TradingReputationBond.sol
    MockLendingProtocol.sol
  scripts/
    deploy.ts
    mintTradingRB.ts
    slashRB.ts
  test/
    TradingReputationBond.test.ts
    MockLendingProtocol.test.ts
  app/
    page.tsx
    trading/page.tsx
    reputation/page.tsx
    lending/page.tsx
    admin/page.tsx
  components/
    wallet-connect.tsx
    trading-panel.tsx
    qualification-card.tsx
    bond-card.tsx
    lending-terms-card.tsx
  lib/
    contracts.ts
    trading-engine.ts
    scoring.ts
    config.ts
    utils.ts
  backend/ or server/ if needed
  supabase/
    schema.sql
  README.md
```

If a different structure is better for the chosen app router setup, keep it clean and equivalent.

---

# Contract Design Guidance

## Keep bond semantics simple

This MVP should have one bond type:

* `TradingRB`

Do not add multiple reputation types in v1.

## Domain-specific meaning

The Trading RB means:

* this wallet demonstrated acceptable trading behavior under Protocol A rules

It does **not** mean:

* universal trust
* universal creditworthiness
* full borrower reputation

Protocol B simply treats it as a useful signal.

## Consumer logic

Protocol B should interpret Trading RB as:

* one trusted input for borrowing access

That is the cross-protocol demonstration.

---

# Scoring / Qualification Logic

Keep qualification logic explicit and readable.

## MVP qualification thresholds

Start with:

* minimum 10 completed trades
* win rate >= 60
* total pnl > 0
* max drawdown <= 15
* violation flag = false

## MVP slash thresholds

Start with:

* max drawdown > 30
  or
* admin-triggered violation

These values should live in a config file or constants.

Do not hide logic.

---

# Development Priorities

Build in this order.

## Phase 1: Smart Contract Base

1. Set up Hardhat
2. Create TradingReputationBond contract
3. Make it non-transferable
4. Add mint
5. Add slash
6. Add expiry logic
7. Add tests

## Phase 2: Consumer Contract

8. Create MockLendingProtocol contract
9. Integrate Trading RB read logic
10. Add borrow terms function
11. Add tests

## Phase 3: Frontend Skeleton

12. Set up Next.js app
13. Add wallet connect
14. Add landing page
15. Add reputation dashboard
16. Add lending dashboard

## Phase 4: Mock Trading System

17. Implement offchain mock trading engine
18. Add trading dashboard
19. Store trading history
20. Compute qualification metrics

## Phase 5: Minting Flow

21. Add evaluator/admin flow
22. Connect qualification status to mint action
23. Display minted bond data in UI

## Phase 6: Slash + Expiry Demo

24. Add slash action
25. Reflect slashed state in lending terms
26. Reflect expired state in lending terms

## Phase 7: Polish

27. Improve styling
28. Improve error handling
29. Improve README
30. Prepare demo script

---

# Required Tests

Write focused tests.

## TradingReputationBond tests

* mint works correctly
* only authorized issuer/admin can mint
* token cannot be transferred
* slash updates status correctly
* expiry logic works
* valid bond check behaves correctly

## MockLendingProtocol tests

* user without bond gets default terms
* user with valid bond gets premium terms
* slashed bond removes premium terms
* expired bond removes premium terms

## Offchain logic tests if applicable

* qualification thresholds compute correctly
* max drawdown computes correctly
* violation logic works

---

# UI / UX Principles

Keep the UI simple and demo-friendly.

## Must be obvious

A professor or viewer should be able to understand:

* what the user did
* when the RB was earned
* what benefits the RB unlocks
* what happens when the RB is slashed or expires

## Avoid clutter

No unnecessary dashboards, charts, or analytics beyond what helps explain the product.

## Good UX goals

* clear call-to-action buttons
* clean status cards
* easy-to-read qualification progress
* visible difference between default and premium lending terms

---

# README Requirements

Write a strong README.

## README should include

* project overview
* problem statement
* what a Trading Reputation Bond is
* why this is cross-protocol
* architecture overview
* stack used
* how to run locally
* how to deploy contracts
* demo flow
* current limitations
* future extensions

---

# Future Additions Section

After MVP, the natural next steps are:

## Future addition 1

Add a `BorrowerRB` as a second domain-specific reputation bond.

## Future addition 2

Let Protocol B combine:

* Trading RB
* Borrower RB

into a borrowing profile.

## Future addition 3

Support multiple trusted issuers.

## Future addition 4

Move more qualification logic onchain or via attestations.

## Future addition 5

Add privacy-preserving proof mechanisms later.

## Future addition 6

Add more consumer protocols such as:

* perp access
* governance permissions
* insurance pricing

These are future only. Do not implement now unless core MVP is finished.

---

# Implementation Philosophy

Very important:

* favor simple and working over elegant and abstract
* keep code readable
* keep contracts minimal
* do not build generalized frameworks
* do not add unnecessary abstractions
* do not introduce multiple bond types in v1
* finish the full end-to-end flow before polishing edge cases

The main thing that must work is:

**Trade on Protocol A -> qualify -> mint Trading RB -> use Trading RB on Protocol B -> lose benefit when slashed or expired**

That is the MVP.

---

# Final Deliverable Expectations

By the end, the project should allow a live demo of:

1. connect wallet
2. perform simulated trades
3. qualify for Trading RB
4. mint non-transferable Trading RB
5. view bond on reputation page
6. open lending page and receive better borrowing terms
7. slash or expire bond
8. show borrowing perks disappear

If there is a tradeoff between broad scope and a polished end-to-end demo, prioritize the polished end-to-end demo.

Build this project now.
