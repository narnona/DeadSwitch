// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// ─────────────────────────────────────────────────────────────────────────────
// Shared Types
// ─────────────────────────────────────────────────────────────────────────────

/// @notice Lifecycle states for an inheritance entry.
/// @dev    "Expiring Soon" and "Claimable" are front-end derived states based on
///         block.timestamp vs deadline; they do not exist on-chain.
enum EntryStatus {
    Active,    // Locked; deadline has not been reached
    Claimed,   // Terminal: beneficiary has claimed the assets
    Cancelled  // Terminal: owner has cancelled the entry
}

/// @notice On-chain representation of a single inheritance entry.
struct InheritanceEntry {
    address beneficiary; // Address authorised to claim after deadline
    address token;       // ERC-20 contract address; address(0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE) means native ETH
    uint256 amount;      // Current escrowed asset amount
    uint256 deadline;    // Unix timestamp after which beneficiary may claim
    uint256 lastRenewed; // Initialised to block.timestamp on creation; updated on each renewal
    EntryStatus status;
}

// ─────────────────────────────────────────────────────────────────────────────
// IVaultFactory
// ─────────────────────────────────────────────────────────────────────────────

interface IVaultFactory {
    // ── Events ───────────────────────────────────────────────────────────────

    /// @notice Emitted when a new Vault is deployed.
    event VaultCreated(address indexed owner, address indexed vault);

    /// @notice Emitted when fee parameters are updated.
    event FeesUpdated(uint256 creationFee, uint256 feeStartIndex, uint256 entryFee);

    /// @notice Emitted when accumulated fees are withdrawn.
    event FeesWithdrawn(address indexed recipient, uint256 amount);

    // ── Write (owner only) ───────────────────────────────────────────────────

    /// @notice Update all three fee parameters atomically.
    /// @param newCreationFee    ETH (wei) charged when deploying a new vault; 0 = free.
    /// @param newFeeStartIndex  Entry number (1-based, inclusive) from which entryFee is
    ///                          charged; 0 = never charge entry fees.
    /// @param newEntryFee       ETH (wei) charged per addEntry call once threshold is reached.
    function setFees(uint256 newCreationFee, uint256 newFeeStartIndex, uint256 newEntryFee)
        external;

    /// @notice Withdraw all accumulated fees held by this contract.
    function withdrawFees(address recipient) external;

    // ── Write (public) ────────────────────────────────────────────────────────

    /// @notice Deploy a new Vault for the caller; each address may only call this once.
    /// @dev    If creationFee > 0 the caller must attach at least that amount of ETH.
    ///         Any excess is refunded.
    function createVault() external payable returns (address vault);

    // ── Read ──────────────────────────────────────────────────────────────────

    /// @notice Return the Vault address for a given owner; returns address(0) if none exists.
    function getVault(address owner) external view returns (address vault);

    // ── Auto-generated getters (public state variables) ───────────────────────
    // function owner() external view returns (address);  -- from Ownable
    function creationFee() external view returns (uint256);
    function feeStartIndex() external view returns (uint256);
    function entryFee() external view returns (uint256);
}

// ─────────────────────────────────────────────────────────────────────────────
// IVault
// ─────────────────────────────────────────────────────────────────────────────

interface IVault {
    // ── Events ───────────────────────────────────────────────────────────────

    /// @notice Emitted when a new inheritance entry is created.
    /// @param note Stored only in the event log for The Graph; never written to state.
    event EntryAdded(
        uint256 indexed entryId,
        address indexed beneficiary,
        address token,
        uint256 amount,
        uint256 deadline,
        string  note
    );

    /// @notice Emitted when an entry's deadline is extended.
    event EntryRenewed(uint256 indexed entryId, uint256 newDeadline);

    /// @notice Emitted when an entry's escrowed amount is increased.
    event AmountIncreased(uint256 indexed entryId, uint256 addedAmount, uint256 newTotal);

    /// @notice Emitted when an entry's escrowed amount is decreased.
    event AmountDecreased(uint256 indexed entryId, uint256 reducedAmount, uint256 newTotal);

    /// @notice Emitted when an entry is cancelled and assets are returned to the owner.
    event EntryCancelled(uint256 indexed entryId);

    /// @notice Emitted when a beneficiary successfully claims escrowed assets.
    event AssetClaimed(uint256 indexed entryId, address indexed beneficiary, uint256 amount);

    // ── Write (vault owner only) ──────────────────────────────────────────────

    /// @notice Add a new inheritance entry and escrow the corresponding assets.
    /// @dev    ETH entries: msg.value must equal amount + entryFee (if applicable).
    ///         ERC-20 entries: caller must approve this contract first;
    ///                         msg.value must equal entryFee (if applicable), or 0.
    /// @param beneficiary Recipient address; must not be address(0).
    /// @param token       ERC-20 contract address; address(0) for native ETH.
    /// @param amount      Amount to escrow; must be > 0.
    /// @param deadline    Expiry timestamp; must be strictly greater than block.timestamp.
    /// @param note        Arbitrary note stored only in the event; not persisted in state.
    function addEntry(
        address beneficiary,
        address token,
        uint256 amount,
        uint256 deadline,
        string calldata note
    ) external payable returns (uint256 entryId);

    /// @notice Extend an entry's deadline.
    /// @param newDeadline Must be strictly greater than the current entry deadline.
    function renewEntry(uint256 entryId, uint256 newDeadline) external;

    /// @notice Increase the escrowed amount for an entry; assets must be transferred in.
    /// @dev    ETH entries: msg.value must equal additionalAmount.
    ///         ERC-20 entries: caller must approve this contract first; msg.value must be 0.
    function increaseAmount(uint256 entryId, uint256 additionalAmount) external payable;

    /// @notice Decrease the escrowed amount for an entry; surplus is returned to the vault owner.
    /// @dev    reduceAmount must be strictly less than entry.amount (cannot reduce to zero).
    function decreaseAmount(uint256 entryId, uint256 reduceAmount) external;

    /// @notice Cancel an entry and return all escrowed assets to the vault owner.
    /// @dev    Entries in Claimed status cannot be cancelled.
    ///         Triggers a swap-and-pop on the active-entry index structures.
    function cancelEntry(uint256 entryId) external;

    // ── Write (beneficiary only) ──────────────────────────────────────────────

    /// @notice Claim escrowed assets after the deadline has passed.
    /// @dev    Requires msg.sender == entry.beneficiary and block.timestamp >= entry.deadline.
    ///         Triggers a swap-and-pop on the active-entry index structures.
    function claim(uint256 entryId) external;

    // ── Read ──────────────────────────────────────────────────────────────────

    /// @notice Return a single entry; reverts if entryId >= entryCount.
    function getEntry(uint256 entryId) external view returns (InheritanceEntry memory);

    /// @notice Return the IDs of all currently Active entries.
    function getActiveEntryIds() external view returns (uint256[] memory);

    /// @notice Return the full data of all currently Active entries.
    function getActiveEntries() external view returns (InheritanceEntry[] memory);

    /// @notice Return full data for a caller-supplied list of entry IDs.
    ///         Reverts if any id >= entryCount.
    function getEntriesByIds(uint256[] calldata ids)
        external
        view
        returns (InheritanceEntry[] memory);

    // ── Auto-generated getters (public state variables) ───────────────────────
    // function owner() external view returns (address);    -- immutable
    // function factory() external view returns (address);  -- immutable
    // function entryCount() external view returns (uint256);
}
