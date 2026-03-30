// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {VaultFactory} from "../src/VaultFactory.sol";

/// @notice Deploys the VaultFactory contract.
/// @dev    Usage:
///
///         # Dry run (no broadcast)
///         forge script script/Deploy.s.sol --rpc-url $RPC_SEPOLIA -vvvv
///
///         # Broadcast + verify
///         forge script script/Deploy.s.sol \
///           --rpc-url $RPC_SEPOLIA \
///           --private-key $DEPLOYER_PRIVATE_KEY \
///           --broadcast \
///           --verify \
///           -vvvv
contract DeployScript is Script {
    // ── Fee configuration — adjust before deploying ────────────────────────

    /// @dev ETH charged when a user creates a vault.
    uint256 constant CREATION_FEE = 0.005 ether;

    /// @dev Entry number (1-based) from which entryFee begins to apply; 0 = disabled.
    uint256 constant FEE_START_INDEX = 4;

    /// @dev ETH charged per addEntry call once the threshold is reached.
    uint256 constant ENTRY_FEE = 0.001 ether;

    function run() external {
        address owner = 0x93e443AbAB621aA780054eC49Dd3bDC75857E4a7;

        console.log("=== DeadSwitch Deployment ===");
        console.log("Network       :", block.chainid);
        console.log("Deployer      :", owner);
        console.log("Admin (owner) :", owner);
        console.log("Creation fee  :", CREATION_FEE);
        console.log("FeeStartIndex :", FEE_START_INDEX);
        console.log("Entry fee     :", ENTRY_FEE);

        vm.startBroadcast(vm.envUint("PRIVATE_KEY"));

        VaultFactory factory = new VaultFactory(owner, CREATION_FEE, FEE_START_INDEX, ENTRY_FEE);

        vm.stopBroadcast();

        console.log("VaultFactory  :", address(factory));
        console.log("=== Done ===");
    }
}
