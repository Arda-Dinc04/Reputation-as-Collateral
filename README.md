# Reputation-as-Collateral (RAC) MVP

RAC is a narrow cross-protocol reputation demo for a blockchain class project. A wallet builds simulated trading history on the Trading Protocol, an issuer mints a non-transferable Trading Reputation Bond when that wallet meets fixed qualification rules, and the Borrowing Protocol (Bank) reads the bond onchain to offer either default or premium borrowing terms.

## Problem statement

Most DeFi protocols treat wallets as isolated accounts with little reusable behavioral context. RAC demonstrates a simple alternative: a protocol-specific reputation object that can be consumed by another protocol without becoming a generic loyalty point.

## What the Trading RB is

The Trading Reputation Bond is an ERC721-based, soulbound reputation object with three core properties:

- Non-transferable
- Expiring
- Slashable

For this MVP, each wallet can have at most one active Trading RB at a time.

## Why this is cross-protocol

The Trading Protocol issues the Trading RB based on trading behavior. The Borrowing Protocol (Bank) does not compute that reputation itself; it only reads bond validity from the bond contract and adjusts lending terms accordingly. That handoff is the core cross-protocol behavior.

## Architecture overview

### Trading Protocol

- Next.js trading dashboard
- Deterministic mock price path
- Local mock storage for trade history
- Metrics for trade count, win rate, PnL, and max drawdown

### RB layer: Trading Reputation Bond

- `contracts/TradingReputationBond.sol`
- ERC721 + Ownable
- Non-transferable by overriding approvals and transfers
- Active, slashed, and expired validity logic

### Borrowing Protocol (Bank)

- `contracts/MockLendingProtocol.sol`
- Reads `hasValidTradingRB(address user)`
- Applies either default or premium terms

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- wagmi
- viem
- RainbowKit
- Solidity
- Hardhat
- OpenZeppelin
- Local mock data layer first, with a minimal Supabase schema included for later swap-in

## Repository structure

```text
rac-mvp/
  contracts/
  scripts/
  test/
  app/
  components/
  lib/
  server/
  supabase/
  public/
```

## Qualification rules

A wallet qualifies for a Trading RB when all of the following are true:

- Completed trades >= 10
- Win rate >= 60%
- Total PnL > 0
- Max drawdown <= 15%
- No violation flag

Slash condition in this MVP:

- Max drawdown > 30%
- Or manual admin slash

## Lending terms

Default terms:

- Borrow cap = 50
- Fee = 800 bps

Premium terms:

- Borrow cap = 80
- Fee = 500 bps

## Local setup

1. Use Node 22 LTS if possible. The current code also compiled under Node 23 in testing, but Hardhat emits a support warning there.
2. Copy `.env.example` to `.env` and set the required values.
3. Install dependencies:

```bash
npm install
```

4. Run contract checks:

```bash
npm run compile
npm test
```

5. Start the app:

```bash
npm run dev
```

## Environment variables

Required for deployment and contract writes:

- `RPC_URL`
- `PRIVATE_KEY`
- `NEXT_PUBLIC_CHAIN_ID`
- `NEXT_PUBLIC_TRADING_RB_ADDRESS`
- `NEXT_PUBLIC_LENDING_PROTOCOL_ADDRESS`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`

Optional for later persistence:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Optional helper script values:

- `TARGET_USER`
- `BOND_TIER`
- `BOND_EXPIRY`
- `TOKEN_ID`
- `SLASH_REASON`

## Contract deploy steps

1. Set `RPC_URL` and `PRIVATE_KEY` in `.env`.
2. Deploy to Base Sepolia:

```bash
npm run deploy
```

3. Copy the printed contract addresses into:

- `NEXT_PUBLIC_TRADING_RB_ADDRESS`
- `NEXT_PUBLIC_LENDING_PROTOCOL_ADDRESS`

4. Restart the Next.js app so the frontend picks up the addresses.

## Vercel deployment

This repository is a monorepo-style layout where the actual Next.js app lives in `rac-mvp/`.

If you import the GitHub repository into Vercel, you must set:

- Root Directory: `rac-mvp`
- Framework Preset: `Next.js`

Environment variables to set in Vercel:

- `NEXT_PUBLIC_CHAIN_ID`
- `NEXT_PUBLIC_TRADING_RB_ADDRESS`
- `NEXT_PUBLIC_LENDING_PROTOCOL_ADDRESS`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`

Optional if you also want contract scripts or backend integrations in that environment:

- `RPC_URL`
- `PRIVATE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

If Vercel is pointed at the repository root instead of `rac-mvp`, the deployment will usually show a generic `404: NOT_FOUND` page because it is not building the Next app directory.

## Demo walkthrough

1. Connect a wallet on the landing page.
2. Open `/trading` and create at least 10 simulated trades.
3. Confirm the qualification card shows that the wallet qualifies.
4. Open `/admin`, target that wallet, and mint the Trading RB.
5. Open `/reputation` and verify the bond is visible and valid.
6. Open `/lending` and confirm premium terms are active.
7. Return to `/admin` and slash the bond.
8. Refresh `/lending` and verify terms fall back to default.
9. Repeat with an expired bond to confirm expiry also removes premium terms.

## Scripts

```bash
npm run compile
npm test
npm run deploy
npm run mint:rb
npm run slash:rb
npm run dev
npm run build
```

## Limitations

- Trading history is stored locally in browser storage for the MVP.
- Qualification is offchain and trusted by the admin flow.
- The lending protocol is mock-only and does not transfer assets.
- No liquidation engine, oracle stack, or trustless evaluation path is included.
- WalletConnect should use a real project id; the placeholder value falls back to local/default behavior and may log a 403 during build or runtime.

## Future additions

Documented only, not implemented:

- Borrower RB
- Combined trust profiles using multiple RBs
- Multiple issuers
- Onchain attestations
- Privacy-preserving qualification proofs
- Additional consumer protocols such as perps or governance
