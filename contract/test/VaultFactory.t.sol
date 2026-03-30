// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {VaultFactory} from "../src/VaultFactory.sol";
import {Vault} from "../src/Vault.sol";

contract VaultFactoryTest is Test {
    VaultFactory internal factory;

    address internal factoryOwner = makeAddr("factoryOwner");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");
    address internal stranger = makeAddr("stranger");

    uint256 internal constant CREATION_FEE = 0.01 ether;
    uint256 internal constant FEE_START_INDEX = 3; // entry fee applies from entry #3 onwards
    uint256 internal constant ENTRY_FEE = 0.001 ether;

    function setUp() public {
        factory = new VaultFactory(factoryOwner, CREATION_FEE, FEE_START_INDEX, ENTRY_FEE);
        vm.deal(alice, 10 ether);
        vm.deal(bob, 10 ether);
    }

    // ── createVault ───────────────────────────────────────────────────────────

    function test_CreateVault_Success() public {
        vm.prank(alice);
        address vault = factory.createVault{value: CREATION_FEE}();

        assertEq(factory.getVault(alice), vault);
        assertEq(Vault(payable(vault)).owner(), alice);
        assertEq(Vault(payable(vault)).factory(), address(factory));
    }

    function test_CreateVault_RefundsExcess() public {
        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(
                VaultFactory.IncorrectETHAmount.selector, CREATION_FEE, CREATION_FEE + 0.5 ether
            )
        );
        factory.createVault{value: CREATION_FEE + 0.5 ether}();
    }

    function test_CreateVault_Revert_AlreadyExists() public {
        vm.startPrank(alice);
        factory.createVault{value: CREATION_FEE}();
        vm.expectRevert(VaultFactory.VaultAlreadyExists.selector);
        factory.createVault{value: CREATION_FEE}();
        vm.stopPrank();
    }

    function test_CreateVault_Revert_InsufficientFee() public {
        vm.prank(alice);
        vm.expectRevert(
            abi.encodeWithSelector(
                VaultFactory.IncorrectETHAmount.selector, CREATION_FEE, CREATION_FEE - 1
            )
        );
        factory.createVault{value: CREATION_FEE - 1}();
    }

    function test_CreateVault_Free_WhenCreationFeeIsZero() public {
        VaultFactory freeFactory = new VaultFactory(factoryOwner, 0, 0, 0);
        vm.prank(alice);
        address vault = freeFactory.createVault();
        assertEq(freeFactory.getVault(alice), vault);
    }

    // ── setFees ───────────────────────────────────────────────────────────────

    function test_SetFees_Success() public {
        vm.prank(factoryOwner);
        factory.setFees(0.02 ether, 5, 0.002 ether);

        assertEq(factory.creationFee(), 0.02 ether);
        assertEq(factory.feeStartIndex(), 5);
        assertEq(factory.entryFee(), 0.002 ether);
    }

    function test_SetFees_Revert_NotOwner() public {
        vm.prank(stranger);
        // OZ Ownable reverts with OwnableUnauthorizedAccount.
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("OwnableUnauthorizedAccount(address)")), stranger
            )
        );
        factory.setFees(0, 0, 0);
    }

    function test_TransferOwnership_NewOwnerCanSetFees() public {
        address newOwner = makeAddr("newOwner");

        vm.prank(factoryOwner);
        factory.transferOwnership(newOwner);

        // Old owner can no longer call setFees.
        vm.prank(factoryOwner);
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("OwnableUnauthorizedAccount(address)")), factoryOwner
            )
        );
        factory.setFees(0, 0, 0);

        // New owner can.
        vm.prank(newOwner);
        factory.setFees(0.05 ether, 1, 0.005 ether);
        assertEq(factory.creationFee(), 0.05 ether);
    }

    // ── withdrawFees ──────────────────────────────────────────────────────────

    function test_WithdrawFees_Success() public {
        vm.prank(alice);
        factory.createVault{value: CREATION_FEE}();

        uint256 balanceBefore = factoryOwner.balance;
        vm.prank(factoryOwner);
        factory.withdrawFees(factoryOwner);

        assertEq(factoryOwner.balance, balanceBefore + CREATION_FEE);
        assertEq(address(factory).balance, 0);
    }

    function test_WithdrawFees_Revert_NotOwner() public {
        vm.prank(stranger);
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("OwnableUnauthorizedAccount(address)")), stranger
            )
        );
        factory.withdrawFees(stranger);
    }

    function test_WithdrawFees_Revert_ZeroAddress() public {
        vm.prank(factoryOwner);
        vm.expectRevert(VaultFactory.ZeroAddress.selector);
        factory.withdrawFees(address(0));
    }

    // ── getVault ──────────────────────────────────────────────────────────────

    function test_GetVault_ReturnsZeroForNonExistent() public view {
        assertEq(factory.getVault(alice), address(0));
    }

    // ── Fuzz ──────────────────────────────────────────────────────────────────

    function testFuzz_CreateVault_MultipleSenders(address sender) public {
        vm.assume(sender != address(0) && sender.code.length == 0);
        vm.deal(sender, 1 ether);
        vm.prank(sender);
        address vault = factory.createVault{value: CREATION_FEE}();
        assertEq(factory.getVault(sender), vault);
    }
}
