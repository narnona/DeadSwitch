# DeadSwitch — Smart Contracts

A Foundry-based decentralised digital asset inheritance protocol.

## Project Structure

```
deadswitch/
├── src/
│   ├── IDeadSwitch.sol      # Shared types (EntryStatus, InheritanceEntry) + interfaces
│   ├── VaultFactory.sol     # Factory: deploys vaults and manages protocol fees
│   └── Vault.sol            # Vault: escrow and inheritance entry logic
├── test/
│   ├── VaultFactory.t.sol
│   ├── Vault.t.sol
│   └── mocks/
│       └── MockERC20.sol
├── script/
│   └── Deploy.s.sol
├── foundry.toml
└── .env.example
```

## Setup

### 1. Install Foundry

```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### 2. Install dependencies

```bash
cd deadswitch
forge install foundry-rs/forge-std --no-commit
forge install OpenZeppelin/openzeppelin-contracts --no-commit
```

### 3. Configure environment variables

```bash
cp .env.example .env
# Fill in RPC URLs, private key, and Etherscan API key.
```

## Development

```bash
# Build
forge build

# Run all tests
forge test -vvvv

# Run a single test file
forge test --match-path test/Vault.t.sol -vvvv

# Run a single test function
forge test --match-test test_Claim_ETH_Success -vvvv

# Gas report
forge test --gas-report

# Coverage
forge coverage

# Format
forge fmt
```

## Deployment

```bash
source .env

# Dry run
forge script script/Deploy.s.sol --rpc-url $RPC_SEPOLIA -vvvv

# Broadcast + verify on Sepolia
forge script script/Deploy.s.sol \
  --rpc-url $RPC_SEPOLIA \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --broadcast \
  --verify \
  -vvvv
```

> sepolia: 0xd8F169e4ec86F7923a72B52F3075130FDeFC2147

## Contract Reference

### VaultFactory

| Function | Access | Description |
|---|---|---|
| `createVault()` | Public | Deploy a new Vault; one per address |
| `setFees(...)` | Owner | Update all three fee parameters |
| `withdrawFees(recipient)` | Owner | Withdraw accumulated protocol fees |
| `transferOwnership(newOwner)` | Owner | Transfer admin rights (OZ Ownable) |
| `getVault(owner)` | Public | Look up a vault address by owner |

### Vault

| Function | Access | Description |
|---|---|---|
| `addEntry(...)` | Vault owner | Create an entry and escrow assets |
| `renewEntry(id, newDeadline)` | Vault owner | Extend the deadline |
| `increaseAmount(id, amount)` | Vault owner | Add more escrowed assets |
| `decreaseAmount(id, amount)` | Vault owner | Reduce escrowed assets |
| `cancelEntry(id)` | Vault owner | Cancel entry and refund assets |
| `claim(id)` | Beneficiary | Claim assets after deadline |
| `getEntry(id)` | Public | Fetch a single entry |
| `getActiveEntryIds()` | Public | IDs of all Active entries |
| `getActiveEntries()` | Public | Full data of all Active entries |
| `getEntriesByIds(ids[])` | Public | Batch fetch by ID list |

### Entry State Machine

```
Active
  ├─ [owner: renewEntry]   → Active (deadline extended)
  ├─ [owner: cancelEntry]  → Cancelled (terminal; assets returned to vault owner)
  └─ [beneficiary: claim after deadline] → Claimed (terminal; assets sent to beneficiary)

Note: "Expiring Soon" and "Claimable" are front-end derived states; not stored on-chain.
```

## Security Design

| Measure | Detail |
|---|---|
| Reentrancy guard | OZ `ReentrancyGuard` on all asset-transferring functions |
| Safe token transfers | OZ `SafeERC20` for non-standard tokens (e.g. USDT) |
| Checks-Effects-Interactions | State updated before any external call |
| Immutable owner | Vault owner set once at deploy time; cannot be changed |
| No upgradability | No proxy pattern; deployed bytecode is final |
| Direct ETH rejection | `receive()` reverts to prevent accounting mismatches |
