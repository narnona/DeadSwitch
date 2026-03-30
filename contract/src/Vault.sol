// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {IVault, IVaultFactory, EntryStatus, InheritanceEntry} from "./interface/IDeadSwitch.sol";

/// @title  Vault
/// @notice Per-owner inheritance vault. Escrows ETH and ERC-20 assets and
///         releases them to designated beneficiaries once a deadline has passed.
/// @dev    The vault owner is set at deploy time by VaultFactory and is immutable.
///         The contract is not upgradeable.
contract Vault is IVault, ReentrancyGuard {
    using SafeERC20 for IERC20;
    address constant NATIVE_ETH = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;

    // ── Public State Variables ───────────────────

    address public immutable owner;
    address public immutable factory;
    uint256 public entryCount;

    // ── Private State Variables ───────────────────────────────────────────────

    mapping(uint256 => InheritanceEntry) private _entries;

    /// @dev Stores only the IDs of Active entries.
    uint256[] private _activeEntryIds;

    /// @dev Maps entryId to its index in _activeEntryIds. Valid only while Active.
    mapping(uint256 => uint256) private _activeIndex;

    // ── Errors ────────────────────────────────────────────────────────────────

    error NotOwner();
    error NotBeneficiary();
    error InvalidEntryId();
    error InvalidBeneficiary();
    error InvalidAmount();
    error InvalidDeadline();
    error EntryNotActive();
    error EntryNotClaimable();
    error DeadlineNotExtended();
    error ReduceAmountTooLarge();
    error InsufficientFee(uint256 required, uint256 provided);
    error TransferFailed();
    error IncorrectETHAmount(uint256 required, uint256 provided);

    // ── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier validEntryId(uint256 entryId) {
        if (entryId >= entryCount) revert InvalidEntryId();
        _;
    }

    modifier onlyActive(uint256 entryId) {
        if (_entries[entryId].status != EntryStatus.Active) revert EntryNotActive();
        _;
    }

    // ── Constructor ───────────────────────────────────────────────────────────

    /// @param _owner   Vault owner; set by VaultFactory to the deploying sender.
    /// @param _factory VaultFactory address used to query fee parameters and receive fees.
    constructor(address _owner, address _factory) {
        owner = _owner;
        factory = _factory;
    }

    // ── Write (vault owner only) ──────────────────────────────────────────────

    /// @inheritdoc IVault
    function addEntry(
        address beneficiary,
        address token,
        uint256 amount,
        uint256 deadline,
        string calldata note
    ) external payable onlyOwner nonReentrant returns (uint256 entryId) {
        if (beneficiary == address(0)) revert InvalidBeneficiary();
        if (amount == 0) revert InvalidAmount();
        if (deadline <= block.timestamp) revert InvalidDeadline();

        uint256 fee = _calcEntryFee();

        if (token == address(NATIVE_ETH)) {
            // Native ETH: msg.value must cover both the escrowed amount and the fee.
            uint256 required = amount + fee;
            if (msg.value != required) revert IncorrectETHAmount(required, msg.value);
        } else {
            // ERC-20: msg.value must cover only the fee; tokens are pulled via transferFrom.
            if (msg.value != fee) revert IncorrectETHAmount(fee, msg.value);

            // Handle potential Fee-on-Transfer tokens by measuring balance change.
            uint256 balanceBefore = IERC20(token).balanceOf(address(this));
            IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
            uint256 balanceAfter = IERC20(token).balanceOf(address(this));
            amount = balanceAfter - balanceBefore;
            if (amount == 0) revert InvalidAmount();
        }

        // Forward the entry fee to the factory contract.
        if (fee > 0) {
            (bool ok,) = factory.call{value: fee}("");
            if (!ok) revert TransferFailed();
        }

        entryId = entryCount;
        entryCount++;

        _entries[entryId] = InheritanceEntry({
            beneficiary: beneficiary,
            token: token,
            amount: amount,
            deadline: deadline,
            lastRenewed: block.timestamp,
            status: EntryStatus.Active
        });

        _activeIndex[entryId] = _activeEntryIds.length;
        _activeEntryIds.push(entryId);

        emit EntryAdded(entryId, beneficiary, token, amount, deadline, note);
    }

    /// @inheritdoc IVault
    function renewEntry(uint256 entryId, uint256 newDeadline)
        external
        onlyOwner
        validEntryId(entryId)
        onlyActive(entryId)
    {
        InheritanceEntry storage entry = _entries[entryId];
        if (newDeadline <= entry.deadline) revert DeadlineNotExtended();

        entry.deadline = newDeadline;
        entry.lastRenewed = block.timestamp;

        emit EntryRenewed(entryId, newDeadline);
    }

    /// @inheritdoc IVault
    function increaseAmount(uint256 entryId, uint256 additionalAmount)
        external
        payable
        onlyOwner
        nonReentrant
        validEntryId(entryId)
        onlyActive(entryId)
    {
        if (additionalAmount == 0) revert InvalidAmount();

        InheritanceEntry storage entry = _entries[entryId];

        if (entry.token == address(NATIVE_ETH)) {
            if (msg.value != additionalAmount) {
                revert IncorrectETHAmount(additionalAmount, msg.value);
            }
        } else {
            if (msg.value != 0) revert IncorrectETHAmount(0, msg.value);

            // Handle potential Fee-on-Transfer tokens by measuring balance change.
            uint256 balanceBefore = IERC20(entry.token).balanceOf(address(this));
            IERC20(entry.token).safeTransferFrom(msg.sender, address(this), additionalAmount);
            uint256 balanceAfter = IERC20(entry.token).balanceOf(address(this));
            additionalAmount = balanceAfter - balanceBefore;
            if (additionalAmount == 0) revert InvalidAmount();
        }

        entry.amount += additionalAmount;

        emit AmountIncreased(entryId, additionalAmount, entry.amount);
    }

    /// @inheritdoc IVault
    function decreaseAmount(uint256 entryId, uint256 reduceAmount)
        external
        onlyOwner
        nonReentrant
        validEntryId(entryId)
        onlyActive(entryId)
    {
        if (reduceAmount == 0) revert InvalidAmount();

        InheritanceEntry storage entry = _entries[entryId];
        if (reduceAmount >= entry.amount) revert ReduceAmountTooLarge();

        entry.amount -= reduceAmount;

        _transferOut(entry.token, owner, reduceAmount);

        emit AmountDecreased(entryId, reduceAmount, entry.amount);
    }

    /// @inheritdoc IVault
    function cancelEntry(uint256 entryId)
        external
        onlyOwner
        nonReentrant
        validEntryId(entryId)
        onlyActive(entryId)
    {
        InheritanceEntry storage entry = _entries[entryId];
        uint256 refundAmount = entry.amount;
        address token = entry.token;

        entry.status = EntryStatus.Cancelled;
        entry.amount = 0;

        _removeFromActive(entryId);
        _transferOut(token, owner, refundAmount);

        emit EntryCancelled(entryId);
    }

    // ── Write (beneficiary only) ──────────────────────────────────────────────

    /// @inheritdoc IVault
    function claim(uint256 entryId)
        external
        nonReentrant
        validEntryId(entryId)
        onlyActive(entryId)
    {
        InheritanceEntry storage entry = _entries[entryId];

        if (msg.sender != entry.beneficiary) revert NotBeneficiary();
        if (block.timestamp < entry.deadline) revert EntryNotClaimable();

        uint256 claimAmount = entry.amount;
        address token = entry.token;
        address beneficiary = entry.beneficiary;

        // State changes before external calls (Checks-Effects-Interactions).
        entry.status = EntryStatus.Claimed;
        entry.amount = 0;

        _removeFromActive(entryId);
        _transferOut(token, beneficiary, claimAmount);

        emit AssetClaimed(entryId, beneficiary, claimAmount);
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    /// @inheritdoc IVault
    function getEntry(uint256 entryId)
        external
        view
        validEntryId(entryId)
        returns (InheritanceEntry memory)
    {
        return _entries[entryId];
    }

    /// @inheritdoc IVault
    function getActiveEntryIds() external view returns (uint256[] memory) {
        return _activeEntryIds;
    }

    /// @inheritdoc IVault
    function getActiveEntries() external view returns (InheritanceEntry[] memory entries) {
        uint256 len = _activeEntryIds.length;
        entries = new InheritanceEntry[](len);
        for (uint256 i = 0; i < len; i++) {
            entries[i] = _entries[_activeEntryIds[i]];
        }
    }

    /// @inheritdoc IVault
    function getEntriesByIds(uint256[] calldata ids)
        external
        view
        returns (InheritanceEntry[] memory entries)
    {
        uint256 len = ids.length;
        entries = new InheritanceEntry[](len);
        for (uint256 i = 0; i < len; i++) {
            if (ids[i] >= entryCount) revert InvalidEntryId();
            entries[i] = _entries[ids[i]];
        }
    }

    // ── Internal Helpers ──────────────────────────────────────────────────────

    /// @dev Remove entryId from _activeEntryIds in O(1) using swap-and-pop.
    function _removeFromActive(uint256 entryId) internal {
        uint256 idx = _activeIndex[entryId];
        uint256 lastId = _activeEntryIds[_activeEntryIds.length - 1];

        _activeEntryIds[idx] = lastId;
        _activeIndex[lastId] = idx;

        _activeEntryIds.pop();
        delete _activeIndex[entryId];
    }

    /// @dev Transfer assets out of the vault: native ETH via call, ERC-20 via safeTransfer.
    function _transferOut(address token, address to, uint256 amount) internal {
        if (token == address(NATIVE_ETH)) {
            (bool ok,) = to.call{value: amount}("");
            if (!ok) revert TransferFailed();
        } else {
            IERC20(token).safeTransfer(to, amount);
        }
    }

    /// @dev Query the factory for the current entry fee applicable to the next addEntry call.
    ///      Returns 0 if feeStartIndex is 0 (disabled) or the threshold has not been reached.
    function _calcEntryFee() internal view returns (uint256) {
        IVaultFactory f = IVaultFactory(factory);
        uint256 startIndex = f.feeStartIndex();
        if (startIndex == 0) return 0;
        // entryCount is the pre-increment count; compare using 1-based indexing.
        if (entryCount + 1 >= startIndex) return f.entryFee();
        return 0;
    }

    // ── Receive ───────────────────────────────────────────────────────────────

    /// @dev Reject direct ETH transfers to prevent accounting mismatches.
    receive() external payable {
        revert("Vault: use addEntry or increaseAmount");
    }
}
