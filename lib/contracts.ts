import { parseAbiItem } from "viem";

import type { BondData, BorrowPosition, BorrowTerms } from "@/lib/types";

export const tradingRBAbi = [
  {
    type: "function",
    name: "getBondByOwner",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "tokenId", type: "uint256" },
      { name: "owner", type: "address" },
      { name: "issuer", type: "address" },
      { name: "tier", type: "uint8" },
      { name: "status", type: "uint8" },
      { name: "issuedAt", type: "uint256" },
      { name: "expiry", type: "uint256" },
      { name: "slashReason", type: "string" },
      { name: "valid", type: "bool" }
    ]
  },
  {
    type: "function",
    name: "hasValidTradingRB",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "bool" }]
  },
  {
    type: "function",
    name: "mintTradingRB",
    stateMutability: "nonpayable",
    inputs: [
      { name: "user", type: "address" },
      { name: "tier", type: "uint8" },
      { name: "expiry", type: "uint256" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "slashRB",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokenId", type: "uint256" },
      { name: "reason", type: "string" }
    ],
    outputs: []
  }
] as const;

export const lendingProtocolAbi = [
  {
    type: "event",
    name: "Borrowed",
    anonymous: false,
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "totalBorrowed", type: "uint256", indexed: false },
      { name: "feeBps", type: "uint256", indexed: false }
    ]
  },
  {
    type: "event",
    name: "Repaid",
    anonymous: false,
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "remainingBorrowed", type: "uint256", indexed: false }
    ]
  },
  {
    type: "function",
    name: "getBorrowTerms",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "borrowCap", type: "uint256" },
      { name: "feeBps", type: "uint256" },
      { name: "premium", type: "bool" }
    ]
  },
  {
    type: "function",
    name: "getBorrowPosition",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "borrowed", type: "uint256" },
      { name: "remainingCapacity", type: "uint256" },
      { name: "borrowCap", type: "uint256" },
      { name: "feeBps", type: "uint256" },
      { name: "premium", type: "bool" }
    ]
  },
  {
    type: "function",
    name: "canBorrow",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    outputs: [{ name: "", type: "bool" }]
  },
  {
    type: "function",
    name: "borrow",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: []
  },
  {
    type: "function",
    name: "repay",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: []
  }
] as const;

export const borrowedEventAbiItem = parseAbiItem(
  "event Borrowed(address indexed user, uint256 amount, uint256 totalBorrowed, uint256 feeBps)"
);
export const repaidEventAbiItem = parseAbiItem(
  "event Repaid(address indexed user, uint256 amount, uint256 remainingBorrowed)"
);

const bondStatusMap = ["None", "Active", "Slashed"] as const;

type BondTuple = readonly [bigint, `0x${string}`, `0x${string}`, bigint, bigint, bigint, bigint, string, boolean];
type BorrowTermsTuple = readonly [bigint, bigint, boolean];
type BorrowPositionTuple = readonly [bigint, bigint, bigint, bigint, boolean];

export function mapBondResult(result?: BondTuple): BondData | null {
  if (!result || Number(result[0]) === 0) {
    return null;
  }

  const expiry = Number(result[6]);
  const expired = expiry * 1000 <= Date.now();

  return {
    tokenId: Number(result[0]),
    owner: result[1],
    issuer: result[2],
    tier: Number(result[3]),
    status: bondStatusMap[Number(result[4])] ?? "None",
    issuedAt: Number(result[5]),
    expiry,
    slashReason: result[7],
    valid: result[8] && !expired,
    expired
  };
}

export function mapBorrowTerms(result?: BorrowTermsTuple): BorrowTerms | null {
  if (!result) {
    return null;
  }

  return {
    borrowCap: Number(result[0]),
    feeBps: Number(result[1]),
    premium: result[2]
  };
}

export function mapBorrowPosition(result?: BorrowPositionTuple): BorrowPosition | null {
  if (!result) {
    return null;
  }

  return {
    borrowed: Number(result[0]),
    remainingCapacity: Number(result[1]),
    borrowCap: Number(result[2]),
    feeBps: Number(result[3]),
    premium: result[4]
  };
}
