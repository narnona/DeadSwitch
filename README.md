# DeadSwitch

DeadSwitch 是一个基于智能合约的去中心化数字资产继承协议：资产持有者（Owner）可以提前设置继承条目（受益人、资产、截止时间），在截止时间到达后由受益人（Beneficiary）自助领取，全程无需信任第三方。

本仓库包含三部分：智能合约（Foundry）、索引层（The Graph Subgraph）与前端 DApp（React + Vite）。

## 仓库结构

```
.
├── contract/   # Foundry 智能合约：VaultFactory / Vault
├── subgraph/   # The Graph：索引 VaultFactory 与 Vault 事件
└── frontend/   # React + TypeScript + Vite 前端
```

## 关键概念

- VaultFactory：工厂合约，负责创建每个 Owner 的 Vault，并管理协议费用
- Vault：金库合约，负责托管资产与继承条目生命周期（添加、续期、增减金额、撤销、到期领取）
- Subgraph：监听 VaultFactory/Vault 的事件，将条目与活动日志索引为可查询的 GraphQL 数据

## 已部署地址（Sepolia）

- VaultFactory：`0xd8F169e4ec86F7923a72B52F3075130FDeFC2147`
- Subgraph 配置见 subgraph.yaml

## 本地开发

### 前置依赖

- Node.js（建议 18+）
- Foundry（用于合约编译/测试/部署）

### 1) 合约（contract/）

```bash
cd contract

# 编译
forge build

# 测试
forge test -vvvv
```

环境变量：

```bash
cd contract
cp .env.example .env
```

`script/Deploy.s.sol` 会读取 `PRIVATE_KEY` 环境变量进行部署，示例：

```bash
cd contract
source .env

# Dry run（不广播）
forge script script/Deploy.s.sol --rpc-url "$SEPOLIA_RPC_URL" -vvvv

# 广播部署（可按需追加 --verify）
forge script script/Deploy.s.sol --rpc-url "$SEPOLIA_RPC_URL" --broadcast -vvvv
```

合约详细说明见 contract/README.md

### 2) Subgraph（subgraph/）

安装依赖与构建：

```bash
cd subgraph
npm install
npm run codegen
npm run build
```
在 The Graph 个人控制台中部署。

### 3) 前端（frontend/）

安装依赖与启动：

```bash
cd frontend
npm install
npm run dev
```

前端需要以下环境变量（建议使用 `frontend/.env.local`）：

```bash
VITE_SUBGRAPH_URL=YOUR_SUBGRAPH_GRAPHQL_ENDPOINT
THEGRAPH_API_KEY=YOUR_THEGRAPH_API_KEY
VITE_VAULT_FACTORY_ADDRESS=0xd8F169e4ec86F7923a72B52F3075130FDeFC2147

# 可选：用于在 UI 中展示地址资产总价值（USD）
VITE_MORALIS_API_KEY=YOUR_MORALIS_API_KEY
```

## 常用命令速查

- 合约测试：`cd contract && forge test -vvvv`
- Subgraph 构建：`cd subgraph && npm run codegen && npm run build`
- 前端开发：`cd frontend && npm run dev`

