// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ITradingReputationBond {
    function hasValidTradingRB(address user) external view returns (bool);
}

contract MockLendingProtocol {
    uint256 public constant DEFAULT_BORROW_CAP = 50;
    uint256 public constant PREMIUM_BORROW_CAP = 80;
    uint256 public constant DEFAULT_FEE_BPS = 800;
    uint256 public constant PREMIUM_FEE_BPS = 500;

    ITradingReputationBond public immutable tradingReputationBond;
    mapping(address => uint256) public borrowedAmount;

    event Borrowed(address indexed user, uint256 amount, uint256 totalBorrowed, uint256 feeBps);
    event Repaid(address indexed user, uint256 amount, uint256 remainingBorrowed);

    constructor(address tradingReputationBondAddress) {
        require(tradingReputationBondAddress != address(0), "Lending: invalid bond contract");
        tradingReputationBond = ITradingReputationBond(tradingReputationBondAddress);
    }

    function getBorrowTerms(address user) external view returns (uint256 borrowCap, uint256 feeBps, bool premium) {
        return _getBorrowTerms(user);
    }

    function getBorrowPosition(
        address user
    ) external view returns (uint256 borrowed, uint256 remainingCapacity, uint256 borrowCap, uint256 feeBps, bool premium) {
        (borrowCap, feeBps, premium) = _getBorrowTerms(user);
        borrowed = borrowedAmount[user];
        remainingCapacity = borrowed >= borrowCap ? 0 : borrowCap - borrowed;
    }

    function canBorrow(address user, uint256 amount) external view returns (bool) {
        (uint256 borrowCap,,) = _getBorrowTerms(user);
        return amount > 0 && borrowedAmount[user] + amount <= borrowCap;
    }

    function borrow(uint256 amount) external {
        (uint256 borrowCap, uint256 feeBps,) = _getBorrowTerms(msg.sender);
        require(amount > 0, "Lending: invalid amount");

        uint256 nextBorrowed = borrowedAmount[msg.sender] + amount;
        require(nextBorrowed <= borrowCap, "Lending: amount exceeds limit");

        borrowedAmount[msg.sender] = nextBorrowed;

        emit Borrowed(msg.sender, amount, nextBorrowed, feeBps);
    }

    function repay(uint256 amount) external {
        require(amount > 0, "Lending: invalid amount");

        uint256 currentBorrowed = borrowedAmount[msg.sender];
        require(currentBorrowed >= amount, "Lending: repay exceeds borrowed");

        uint256 remainingBorrowed = currentBorrowed - amount;
        borrowedAmount[msg.sender] = remainingBorrowed;

        emit Repaid(msg.sender, amount, remainingBorrowed);
    }

    function _getBorrowTerms(address user) internal view returns (uint256 borrowCap, uint256 feeBps, bool premium) {
        premium = tradingReputationBond.hasValidTradingRB(user);
        if (premium) {
            return (PREMIUM_BORROW_CAP, PREMIUM_FEE_BPS, true);
        }

        return (DEFAULT_BORROW_CAP, DEFAULT_FEE_BPS, false);
    }
}
