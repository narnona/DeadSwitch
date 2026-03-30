// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IVaultFactory} from "./interface/IDeadSwitch.sol";
import {Vault} from "./Vault.sol";

/// @title  VaultFactory
/// @notice Deploys Vault instances, maintains the owner-to-vault mapping, and
///         manages protocol-wide fee parameters.
/// @dev    Ownership (and therefore fee administration) is transferable via
///         OpenZeppelin Ownable. The contract itself is not upgradeable.
contract VaultFactory is IVaultFactory, Ownable {
    // ── State Variables ───────────────────────────────────────────────────────

    /// @notice ETH (wei) charged when a user deploys a new vault; 0 = free.
    uint256 public creationFee;

    /// @notice Entry number (1-based, inclusive) from which entryFee begins to apply;
    ///         0 = never charge entry fees.
    uint256 public feeStartIndex;

    /// @notice ETH (wei) charged per addEntry call once feeStartIndex is reached.
    uint256 public entryFee;

    mapping(address => address) private _ownerToVault;

    // ── Errors ────────────────────────────────────────────────────────────────

    error VaultAlreadyExists();
    error IncorrectETHAmount(uint256 required, uint256 provided);
    error ZeroAddress();
    error TransferFailed();

    // ── Constructor ───────────────────────────────────────────────────────────

    /// @param initialOwner   Address granted Ownable ownership (fee admin).
    /// @param _creationFee   Initial vault-creation fee (wei).
    /// @param _feeStartIndex Initial entry-fee threshold (1-based; 0 = disabled).
    /// @param _entryFee      Initial per-entry fee (wei).
    constructor(
        address initialOwner,
        uint256 _creationFee,
        uint256 _feeStartIndex,
        uint256 _entryFee
    ) Ownable(initialOwner) {
        creationFee = _creationFee;
        feeStartIndex = _feeStartIndex;
        entryFee = _entryFee;
    }

    // ── Write (owner only) ────────────────────────────────────────────────────

    /// @inheritdoc IVaultFactory
    function setFees(
        uint256 newCreationFee,
        uint256 newFeeStartIndex,
        uint256 newEntryFee
    ) external onlyOwner {
        creationFee = newCreationFee;
        feeStartIndex = newFeeStartIndex;
        entryFee = newEntryFee;
        emit FeesUpdated(newCreationFee, newFeeStartIndex, newEntryFee);
    }

    /// @inheritdoc IVaultFactory
    function withdrawFees(address recipient) external onlyOwner {
        if (recipient == address(0)) revert ZeroAddress();
        uint256 balance = address(this).balance;
        (bool ok,) = recipient.call{value: balance}("");
        if (!ok) revert TransferFailed();
        emit FeesWithdrawn(recipient, balance);
    }

    // ── Write (public) ────────────────────────────────────────────────────────

    /// @inheritdoc IVaultFactory
    function createVault() external payable returns (address vault) {
        if (_ownerToVault[msg.sender] != address(0)) revert VaultAlreadyExists();
        if (msg.value != creationFee) revert IncorrectETHAmount(creationFee, msg.value);

        Vault v = new Vault(msg.sender, address(this));
        vault = address(v);
        _ownerToVault[msg.sender] = vault;

        emit VaultCreated(msg.sender, vault);
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    /// @inheritdoc IVaultFactory
    function getVault(address vaultOwner) external view returns (address vault) {
        vault = _ownerToVault[vaultOwner];
    }

    // ── Receive ───────────────────────────────────────────────────────────────

    /// @dev Accept ETH forwarded from Vault contracts as entry fees.
    receive() external payable {}
}
