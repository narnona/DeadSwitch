// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {VaultFactory} from "../src/VaultFactory.sol";
import {Vault} from "../src/Vault.sol";
import {EntryStatus, InheritanceEntry} from "../src/interface/IDeadSwitch.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract VaultTest is Test {
    VaultFactory internal factory;
    Vault internal vault;
    MockERC20 internal usdc;

    address internal factoryOwner = makeAddr("factoryOwner");
    address internal alice = makeAddr("alice");   // vault owner
    address internal bob = makeAddr("bob");       // beneficiary
    address internal carol = makeAddr("carol");   // secondary beneficiary
    address internal stranger = makeAddr("stranger");

    uint256 internal constant CREATION_FEE = 0.01 ether;
    uint256 internal constant ENTRY_FEE = 0.001 ether;
    uint256 internal constant FEE_START_INDEX = 3; // entry fee charged from entry #3

    uint256 internal constant ONE_ETH = 1 ether;
    uint256 internal constant ONE_YEAR = 365 days;

    address internal constant NATIVE_ETH = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;

    function setUp() public {
        factory = new VaultFactory(factoryOwner, CREATION_FEE, FEE_START_INDEX, ENTRY_FEE);
        usdc = new MockERC20("USD Coin", "USDC", 6);

        vm.deal(alice, 100 ether);
        vm.deal(bob, 1 ether);
        vm.deal(stranger, 10 ether);

        vm.prank(alice);
        address vaultAddr = factory.createVault{value: CREATION_FEE}();
        vault = Vault(payable(vaultAddr));

        usdc.mint(alice, 10_000e6);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    function _deadline(uint256 secondsFromNow) internal view returns (uint256) {
        return block.timestamp + secondsFromNow;
    }

    /// @dev Add an ETH entry as alice; automatically includes the entry fee when applicable.
    function _addETHEntry(address beneficiary, uint256 amount, uint256 deadline)
        internal
        returns (uint256)
    {
        uint256 fee = vault.entryCount() + 1 >= FEE_START_INDEX ? ENTRY_FEE : 0;
        vm.prank(alice);
        return vault.addEntry{value: amount + fee}(beneficiary, NATIVE_ETH, amount, deadline, "");
    }

    /// @dev Add a USDC entry as alice; automatically includes the entry fee when applicable.
    function _addUSDCEntry(address beneficiary, uint256 amount, uint256 deadline)
        internal
        returns (uint256)
    {
        uint256 fee = vault.entryCount() + 1 >= FEE_START_INDEX ? ENTRY_FEE : 0;
        vm.startPrank(alice);
        usdc.approve(address(vault), amount);
        uint256 id = vault.addEntry{value: fee}(beneficiary, address(usdc), amount, deadline, "");
        vm.stopPrank();
        return id;
    }

    // ── addEntry ──────────────────────────────────────────────────────────────

    function test_AddEntry_ETH_Success() public {
        uint256 dl = _deadline(ONE_YEAR);
        vm.prank(alice);
        uint256 id = vault.addEntry{value: ONE_ETH}(bob, NATIVE_ETH, ONE_ETH, dl, "test note");

        assertEq(id, 0);
        assertEq(vault.entryCount(), 1);

        InheritanceEntry memory e = vault.getEntry(0);
        assertEq(e.beneficiary, bob);
        assertEq(e.token, NATIVE_ETH);
        assertEq(e.amount, ONE_ETH);
        assertEq(e.deadline, dl);
        assertEq(uint8(e.status), uint8(EntryStatus.Active));
        assertEq(e.lastRenewed, block.timestamp);
    }

    function test_AddEntry_ERC20_Success() public {
        uint256 amount = 1000e6;
        uint256 dl = _deadline(ONE_YEAR);

        vm.startPrank(alice);
        usdc.approve(address(vault), amount);
        uint256 id = vault.addEntry{value: 0}(bob, address(usdc), amount, dl, "usdc entry");
        vm.stopPrank();

        InheritanceEntry memory e = vault.getEntry(id);
        assertEq(e.token, address(usdc));
        assertEq(e.amount, amount);
        assertEq(usdc.balanceOf(address(vault)), amount);
    }

    function test_AddEntry_SetsActiveIndex() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        _addETHEntry(carol, ONE_ETH, _deadline(ONE_YEAR));

        uint256[] memory ids = vault.getActiveEntryIds();
        assertEq(ids.length, 2);
        assertEq(ids[0], 0);
        assertEq(ids[1], 1);
    }

    function test_AddEntry_EntryFee_ChargedAfterThreshold() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR)); // entry #1 - free
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR)); // entry #2 - free

        // Entry #3: fee applies.
        uint256 factoryBalanceBefore = address(factory).balance;
        vm.prank(alice);
        vault.addEntry{value: ONE_ETH + ENTRY_FEE}(
            bob, NATIVE_ETH, ONE_ETH, _deadline(ONE_YEAR), ""
        );
        assertEq(address(factory).balance, factoryBalanceBefore + ENTRY_FEE);
    }

    function test_AddEntry_Revert_NotOwner() public {
        vm.prank(stranger);
        vm.expectRevert(Vault.NotOwner.selector);
        vault.addEntry{value: ONE_ETH}(bob, NATIVE_ETH, ONE_ETH, _deadline(ONE_YEAR), "");
    }

    function test_AddEntry_Revert_ZeroBeneficiary() public {
        vm.prank(alice);
        vm.expectRevert(Vault.InvalidBeneficiary.selector);
        vault.addEntry{value: ONE_ETH}(address(0), NATIVE_ETH, ONE_ETH, _deadline(ONE_YEAR), "");
    }

    function test_AddEntry_Revert_ZeroAmount() public {
        vm.prank(alice);
        vm.expectRevert(Vault.InvalidAmount.selector);
        vault.addEntry{value: 0}(bob, NATIVE_ETH, 0, _deadline(ONE_YEAR), "");
    }

    function test_AddEntry_Revert_DeadlineInPast() public {
        vm.prank(alice);
        vm.expectRevert(Vault.InvalidDeadline.selector);
        vault.addEntry{value: ONE_ETH}(bob, NATIVE_ETH, ONE_ETH, block.timestamp, "");
    }

    function test_AddEntry_Revert_WrongETHAmount() public {
        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(Vault.IncorrectETHAmount.selector, ONE_ETH, ONE_ETH - 1)
        );
        vault.addEntry{value: ONE_ETH - 1}(bob, NATIVE_ETH, ONE_ETH, _deadline(ONE_YEAR), "");
    }

    // ── renewEntry ────────────────────────────────────────────────────────────

    function test_RenewEntry_Success() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        uint256 newDeadline = _deadline(ONE_YEAR * 2);

        vm.warp(block.timestamp + 30 days);
        vm.prank(alice);
        vault.renewEntry(0, newDeadline);

        InheritanceEntry memory e = vault.getEntry(0);
        assertEq(e.deadline, newDeadline);
        assertEq(e.lastRenewed, block.timestamp);
    }

    function test_RenewEntry_Revert_NotOwner() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        vm.prank(stranger);
        vm.expectRevert(Vault.NotOwner.selector);
        vault.renewEntry(0, _deadline(ONE_YEAR * 2));
    }

    function test_RenewEntry_Revert_DeadlineNotExtended() public {
        uint256 dl = _deadline(ONE_YEAR);
        _addETHEntry(bob, ONE_ETH, dl);

        vm.prank(alice);
        vm.expectRevert(Vault.DeadlineNotExtended.selector);
        vault.renewEntry(0, dl); // same deadline — must be strictly greater
    }

    function test_RenewEntry_Revert_InvalidEntryId() public {
        vm.prank(alice);
        vm.expectRevert(Vault.InvalidEntryId.selector);
        vault.renewEntry(99, _deadline(ONE_YEAR));
    }

    // ── increaseAmount ────────────────────────────────────────────────────────

    function test_IncreaseAmount_ETH_Success() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));

        vm.prank(alice);
        vault.increaseAmount{value: 0.5 ether}(0, 0.5 ether);

        assertEq(vault.getEntry(0).amount, 1.5 ether);
        assertEq(address(vault).balance, 1.5 ether);
    }

    function test_IncreaseAmount_ERC20_Success() public {
        _addUSDCEntry(bob, 1000e6, _deadline(ONE_YEAR));

        vm.startPrank(alice);
        usdc.approve(address(vault), 500e6);
        vault.increaseAmount(0, 500e6);
        vm.stopPrank();

        assertEq(vault.getEntry(0).amount, 1500e6);
    }

    function test_IncreaseAmount_Revert_NotOwner() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        vm.prank(stranger);
        vm.expectRevert(Vault.NotOwner.selector);
        vault.increaseAmount{value: 0.5 ether}(0, 0.5 ether);
    }

    // ── decreaseAmount ────────────────────────────────────────────────────────

    function test_DecreaseAmount_ETH_Success() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        uint256 aliceBalanceBefore = alice.balance;

        vm.prank(alice);
        vault.decreaseAmount(0, 0.3 ether);

        assertEq(vault.getEntry(0).amount, 0.7 ether);
        assertEq(alice.balance, aliceBalanceBefore + 0.3 ether);
    }

    function test_DecreaseAmount_ERC20_Success() public {
        _addUSDCEntry(bob, 1000e6, _deadline(ONE_YEAR));
        uint256 aliceUSDCBefore = usdc.balanceOf(alice);

        vm.prank(alice);
        vault.decreaseAmount(0, 300e6);

        assertEq(vault.getEntry(0).amount, 700e6);
        assertEq(usdc.balanceOf(alice), aliceUSDCBefore + 300e6);
    }

    function test_DecreaseAmount_Revert_ToZero() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        vm.prank(alice);
        vm.expectRevert(Vault.ReduceAmountTooLarge.selector);
        vault.decreaseAmount(0, ONE_ETH);
    }

    function test_DecreaseAmount_Revert_ExceedsAmount() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        vm.prank(alice);
        vm.expectRevert(Vault.ReduceAmountTooLarge.selector);
        vault.decreaseAmount(0, ONE_ETH + 1);
    }

    // ── cancelEntry ───────────────────────────────────────────────────────────

    function test_CancelEntry_ETH_Success() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        uint256 aliceBalanceBefore = alice.balance;

        vm.prank(alice);
        vault.cancelEntry(0);

        InheritanceEntry memory e = vault.getEntry(0);
        assertEq(uint8(e.status), uint8(EntryStatus.Cancelled));
        assertEq(e.amount, 0);
        assertEq(alice.balance, aliceBalanceBefore + ONE_ETH);
        assertEq(vault.getActiveEntryIds().length, 0);
    }

    function test_CancelEntry_UpdatesActiveIndex_SwapAndPop() public {
        _addETHEntry(bob,   ONE_ETH, _deadline(ONE_YEAR)); // id=0
        _addETHEntry(carol, ONE_ETH, _deadline(ONE_YEAR)); // id=1
        _addETHEntry(bob,   ONE_ETH, _deadline(ONE_YEAR)); // id=2 (fee-bearing)

        // Cancel id=1; expect id=2 to be swapped into position 1.
        vm.prank(alice);
        vault.cancelEntry(1);

        uint256[] memory active = vault.getActiveEntryIds();
        assertEq(active.length, 2);
        assertEq(active[0], 0);
        assertEq(active[1], 2);
    }

    function test_CancelEntry_Revert_NotOwner() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        vm.prank(stranger);
        vm.expectRevert(Vault.NotOwner.selector);
        vault.cancelEntry(0);
    }

    function test_CancelEntry_Revert_AlreadyClaimed() public {
        _addETHEntry(bob, ONE_ETH, _deadline(1));
        vm.warp(block.timestamp + 2);
        vm.prank(bob);
        vault.claim(0);

        vm.prank(alice);
        vm.expectRevert(Vault.EntryNotActive.selector);
        vault.cancelEntry(0);
    }

    // ── claim ─────────────────────────────────────────────────────────────────

    function test_Claim_ETH_Success() public {
        uint256 dl = _deadline(ONE_YEAR);
        _addETHEntry(bob, ONE_ETH, dl);

        vm.warp(dl + 1);
        uint256 bobBalanceBefore = bob.balance;
        vm.prank(bob);
        vault.claim(0);

        InheritanceEntry memory e = vault.getEntry(0);
        assertEq(uint8(e.status), uint8(EntryStatus.Claimed));
        assertEq(e.amount, 0);
        assertEq(bob.balance, bobBalanceBefore + ONE_ETH);
        assertEq(vault.getActiveEntryIds().length, 0);
    }

    function test_Claim_ERC20_Success() public {
        uint256 dl = _deadline(ONE_YEAR);
        _addUSDCEntry(bob, 1000e6, dl);

        vm.warp(dl + 1);
        vm.prank(bob);
        vault.claim(0);

        assertEq(usdc.balanceOf(bob), 1000e6);
        assertEq(uint8(vault.getEntry(0).status), uint8(EntryStatus.Claimed));
    }

    function test_Claim_Revert_NotBeneficiary() public {
        uint256 dl = _deadline(ONE_YEAR);
        _addETHEntry(bob, ONE_ETH, dl);

        vm.warp(dl + 1);
        vm.prank(stranger);
        vm.expectRevert(Vault.NotBeneficiary.selector);
        vault.claim(0);
    }

    function test_Claim_Revert_BeforeDeadline() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));

        vm.prank(bob);
        vm.expectRevert(Vault.EntryNotClaimable.selector);
        vault.claim(0);
    }

    function test_Claim_Revert_OneSecondBeforeDeadline() public {
        uint256 dl = _deadline(ONE_YEAR);
        _addETHEntry(bob, ONE_ETH, dl);

        vm.warp(dl - 1);
        vm.prank(bob);
        vm.expectRevert(Vault.EntryNotClaimable.selector);
        vault.claim(0);
    }

    function test_Claim_Revert_AlreadyClaimed() public {
        uint256 dl = _deadline(1);
        _addETHEntry(bob, ONE_ETH, dl);

        vm.warp(dl + 1);
        vm.prank(bob);
        vault.claim(0);

        vm.prank(bob);
        vm.expectRevert(Vault.EntryNotActive.selector);
        vault.claim(0); // second claim must fail
    }

    // ── getEntry ──────────────────────────────────────────────────────────────

    function test_GetEntry_Revert_InvalidId() public {
        vm.expectRevert(Vault.InvalidEntryId.selector);
        vault.getEntry(0); // no entries exist yet
    }

    // ── getActiveEntries ──────────────────────────────────────────────────────

    function test_GetActiveEntries_ReturnsCorrectData() public {
        _addETHEntry(bob,   ONE_ETH,  _deadline(ONE_YEAR));
        _addETHEntry(carol, 2 ether, _deadline(ONE_YEAR * 2));

        InheritanceEntry[] memory entries = vault.getActiveEntries();
        assertEq(entries.length, 2);
        assertEq(entries[0].beneficiary, bob);
        assertEq(entries[1].beneficiary, carol);
    }

    function test_GetActiveEntries_EmptyAfterAllCancelled() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));
        vm.prank(alice);
        vault.cancelEntry(0);

        assertEq(vault.getActiveEntries().length, 0);
    }

    // ── getEntriesByIds ───────────────────────────────────────────────────────

    function test_GetEntriesByIds_Success() public {
        _addETHEntry(bob,   ONE_ETH, _deadline(ONE_YEAR));
        _addETHEntry(carol, 2 ether, _deadline(ONE_YEAR));

        uint256[] memory ids = new uint256[](2);
        ids[0] = 1;
        ids[1] = 0;

        InheritanceEntry[] memory entries = vault.getEntriesByIds(ids);
        assertEq(entries[0].beneficiary, carol);
        assertEq(entries[1].beneficiary, bob);
    }

    function test_GetEntriesByIds_Revert_OutOfRange() public {
        _addETHEntry(bob, ONE_ETH, _deadline(ONE_YEAR));

        uint256[] memory ids = new uint256[](1);
        ids[0] = 1; // entryCount == 1, so id=1 is out of range

        vm.expectRevert(Vault.InvalidEntryId.selector);
        vault.getEntriesByIds(ids);
    }

    // ── Reentrancy ────────────────────────────────────────────────────────────

    function test_Claim_Revert_Reentrancy() public {
        ReentrantBeneficiary attacker = new ReentrantBeneficiary(address(vault));
        vm.deal(address(attacker), 1 ether);

        uint256 dl = _deadline(ONE_YEAR);
        vm.prank(alice);
        vault.addEntry{value: ONE_ETH}(address(attacker), NATIVE_ETH, ONE_ETH, dl, "");

        vm.warp(dl + 1);
        vm.expectRevert();
        attacker.attack(0);
    }

    // ── Fuzz ──────────────────────────────────────────────────────────────────

    function testFuzz_AddEntry_ETH(uint256 amount, uint256 secondsAhead) public {
        amount = bound(amount, 1, 50 ether);
        secondsAhead = bound(secondsAhead, 1, ONE_YEAR * 10);
        vm.deal(alice, alice.balance + amount);

        vm.prank(alice);
        uint256 id =
            vault.addEntry{value: amount}(bob, NATIVE_ETH, amount, _deadline(secondsAhead), "");

        assertEq(vault.getEntry(id).amount, amount);
    }

    function testFuzz_RenewEntry(uint256 extraSeconds) public {
        extraSeconds = bound(extraSeconds, 1, ONE_YEAR * 5);
        uint256 dl = _deadline(ONE_YEAR);
        _addETHEntry(bob, ONE_ETH, dl);

        uint256 newDeadline = dl + extraSeconds;
        vm.prank(alice);
        vault.renewEntry(0, newDeadline);

        assertEq(vault.getEntry(0).deadline, newDeadline);
    }
}

// ── Attacker Contract ─────────────────────────────────────────────────────────

/// @dev Attempts a reentrancy attack on Vault.claim via its receive() hook.
contract ReentrantBeneficiary {
    Vault private target;
    uint256 private entryId;

    constructor(address _vault) {
        target = Vault(payable(_vault));
    }

    function attack(uint256 _entryId) external {
        entryId = _entryId;
        target.claim(_entryId);
    }

    receive() external payable {
        target.claim(entryId); // attempt re-entry
    }
}
