// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract TradingReputationBond is ERC721, Ownable {
    enum BondStatus {
        None,
        Active,
        Slashed
    }

    struct Bond {
        uint256 tokenId;
        address issuer;
        uint8 tier;
        BondStatus status;
        uint256 issuedAt;
        uint256 expiry;
        string slashReason;
    }

    uint256 private _nextTokenId = 1;

    mapping(uint256 => Bond) private _bonds;
    mapping(address => uint256) private _ownerToTokenId;

    event TradingRBMinted(address indexed user, uint256 indexed tokenId, uint8 tier, uint256 expiry);
    event TradingRBSlashed(uint256 indexed tokenId, string reason);

    constructor() ERC721("Trading Reputation Bond", "TRB") {}

    function mintTradingRB(address user, uint8 tier, uint256 expiry) external onlyOwner {
        require(user != address(0), "TradingRB: invalid user");
        require(expiry > block.timestamp, "TradingRB: invalid expiry");
        require(!hasValidTradingRB(user), "TradingRB: active bond exists");

        uint256 tokenId = _nextTokenId++;
        _safeMint(user, tokenId);

        _bonds[tokenId] = Bond({
            tokenId: tokenId,
            issuer: msg.sender,
            tier: tier,
            status: BondStatus.Active,
            issuedAt: block.timestamp,
            expiry: expiry,
            slashReason: ""
        });
        _ownerToTokenId[user] = tokenId;

        emit TradingRBMinted(user, tokenId, tier, expiry);
    }

    function slashRB(uint256 tokenId, string calldata reason) external onlyOwner {
        require(_ownerOf(tokenId) != address(0), "TradingRB: token does not exist");

        Bond storage bond = _bonds[tokenId];
        require(bond.status == BondStatus.Active, "TradingRB: bond not active");

        bond.status = BondStatus.Slashed;
        bond.slashReason = reason;

        emit TradingRBSlashed(tokenId, reason);
    }

    function hasValidTradingRB(address user) public view returns (bool) {
        uint256 tokenId = _ownerToTokenId[user];
        if (tokenId == 0) {
            return false;
        }

        Bond memory bond = _bonds[tokenId];
        return bond.status == BondStatus.Active && !isExpired(tokenId);
    }

    function getBondByOwner(address user)
        external
        view
        returns (
            uint256 tokenId,
            address owner,
            address issuer,
            uint8 tier,
            BondStatus status,
            uint256 issuedAt,
            uint256 expiry,
            string memory slashReason,
            bool valid
        )
    {
        tokenId = _ownerToTokenId[user];
        if (tokenId == 0) {
            return (0, address(0), address(0), 0, BondStatus.None, 0, 0, "", false);
        }

        Bond memory bond = _bonds[tokenId];
        return (
            bond.tokenId,
            ownerOf(tokenId),
            bond.issuer,
            bond.tier,
            bond.status,
            bond.issuedAt,
            bond.expiry,
            bond.slashReason,
            hasValidTradingRB(user)
        );
    }

    function isExpired(uint256 tokenId) public view returns (bool) {
        require(_ownerOf(tokenId) != address(0), "TradingRB: token does not exist");
        return _bonds[tokenId].expiry <= block.timestamp;
    }

    function approve(address, uint256) public pure override {
        revert("TradingRB: soulbound");
    }

    function setApprovalForAll(address, bool) public pure override {
        revert("TradingRB: soulbound");
    }

    function transferFrom(address, address, uint256) public pure override {
        revert("TradingRB: soulbound");
    }

    function safeTransferFrom(address, address, uint256) public pure override {
        revert("TradingRB: soulbound");
    }

    function safeTransferFrom(address, address, uint256, bytes memory) public pure override {
        revert("TradingRB: soulbound");
    }
}
